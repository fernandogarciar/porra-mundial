import { prisma } from "@/lib/prisma";

function getWinner(match: any) {
  if (!match.homeScore || !match.awayScore) return null;

  if (match.homeScore > match.awayScore) {
    return match.homeTeamId;
  }

  if (match.awayScore > match.homeScore) {
    return match.awayTeamId;
  }

  return null; // empate (luego puedes meter penalties)
}

export async function propagateKnockout(matchId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
  });

  if (!match) return;

  const winner = getWinner(match);
  if (!winner) return;

  if (!match.nextMatchId) return;

  const nextMatch = await prisma.match.findUnique({
    where: { id: match.nextMatchId },
  });

  if (!nextMatch) return;

  // slot 0 = home, slot 1 = away
  const updateData =
    match.nextSlot === 0
      ? { homeTeamId: winner }
      : { awayTeamId: winner };

  await prisma.match.update({
    where: { id: nextMatch.id },
    data: updateData,
  });
}