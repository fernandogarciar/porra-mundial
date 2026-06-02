import { prisma } from "@/lib/prisma";
import { PredictionType } from "@prisma/client";

function getResult(home: number, away: number): PredictionType {
  if (home === away) return "DRAW";
  return home > away ? "HOME" : "AWAY";
}

export async function updateMatchAndScore(
  matchId: string,
  homeScore: number,
  awayScore: number
) {
  // 1. actualizar partido
  const match = await prisma.match.update({
    where: { id: matchId },
    data: {
      homeScore,
      awayScore,
    },
  });

  const result = getResult(homeScore, awayScore);

  // 2. traer predictions del partido
  const predictions = await prisma.matchPrediction.findMany({
    where: { matchId },
    include: {
      bet: true,
    },
  });

  // 3. puntuar SOLO bets PAID
  for (const p of predictions) {
    if (p.bet?.status !== "PAID") continue;

    const points = p.prediction === result ? 1 : 0;

    await prisma.matchPrediction.update({
      where: { id: p.id },
      data: { points },
    });
  }

  // 4. recalcular bets afectadas
  const betIds = [
    ...new Set(
      predictions
        .filter((p) => p.bet?.status === "PAID")
        .map((p) => p.betId)
    ),
  ];

  for (const betId of betIds) {
    const total = await prisma.matchPrediction.aggregate({
      where: { betId },
      _sum: { points: true },
    });

    await prisma.bet.update({
      where: { id: betId },
      data: {
        totalPoints: total._sum.points ?? 0,
      },
    });
  }

  // 5. PROPAGACIÓN AL BRACKET (knockout)
  const updatedMatch = await prisma.match.findUnique({
    where: { id: matchId },
  });

  if (updatedMatch?.nextMatchId) {
    const winner =
      homeScore > awayScore
        ? updatedMatch.homeTeamId
        : updatedMatch.awayTeamId;

    if (winner) {
      await prisma.match.update({
        where: { id: updatedMatch.nextMatchId },
        data: {
          ...(updatedMatch.nextSlot === 1
            ? { homeTeamId: winner }
            : { awayTeamId: winner }),
        },
      });
    }
  }

  return match;
}