import { prisma } from "@/lib/prisma";
import { MatchStage } from "@prisma/client";

export async function progressMatch(matchId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  if (!match || match.homeScore == null || match.awayScore == null) return;

  // 1. detectar ganador
  const winner =
    match.homeScore > match.awayScore
      ? match.homeTeam
      : match.awayTeam;

  if (!winner) return;

  // 2. determinar siguiente fase
  const nextStage = getNextStage(match.stage);

  if (!nextStage) return;

  // 3. encontrar siguiente match libre o crear uno
  const nextMatch = await findOrCreateNextMatch(nextStage, match);

  if (!nextMatch) return;

  // 4. asignar equipo al siguiente partido
  await assignTeamToNextMatch(nextMatch, winner.id, match);
}

function getNextStage(stage: MatchStage): MatchStage | null {
  switch (stage) {
    case "GROUP":
      return "ROUND_OF_16";
    case "ROUND_OF_16":
      return "QUARTER_FINAL";
    case "QUARTER_FINAL":
      return "SEMI_FINAL";
    case "SEMI_FINAL":
      return "FINAL";
    default:
      return null;
  }
}
async function findOrCreateNextMatch(nextStage: MatchStage, match: any) {
  // buscar partido vacío en esa fase
  let nextMatch = await prisma.match.findFirst({
    where: {
      stage: nextStage,
      homeTeamId: null,
    },
  });

  // si no existe, crear uno
  if (!nextMatch) {
    nextMatch = await prisma.match.create({
      data: {
        stage: nextStage,
        matchNumber: 0,
        matchDate: new Date(),
      },
    });
  }

  return nextMatch;
}

async function assignTeamToNextMatch(
  nextMatch: any,
  teamId: string,
  fromMatch: any
) {
  const updateData =
    !nextMatch.homeTeamId
      ? { homeTeamId: teamId }
      : { awayTeamId: teamId };

  await prisma.match.update({
    where: { id: nextMatch.id },
    data: updateData,
  });
}