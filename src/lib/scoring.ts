import { PrismaClient, PredictionType } from "@prisma/client";
import { propagateKnockout } from "./knockout";

const prisma = new PrismaClient();

function getResult(home: number, away: number): PredictionType {
  if (home === away) return "DRAW";
  return home > away ? "HOME" : "AWAY";
}

export async function updateMatchAndScore(
  matchId: string,
  homeScore: number,
  awayScore: number
) {
  const match = await prisma.match.update({
    where: { id: matchId },
    data: { homeScore, awayScore },
  });

  const result = getResult(homeScore, awayScore);

  const predictions = await prisma.matchPrediction.findMany({
    where: { matchId },
    include: { bet: true },
  });

  for (const p of predictions) {
    if (p.bet?.status !== "PAID") continue;

    const points = p.prediction === result ? 1 : 0;

    await prisma.matchPrediction.update({
      where: { id: p.id },
      data: { points },
    });
  }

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

  // 🔥 BRACKET ENGINE
  await propagateKnockout(matchId);

  return match;
}