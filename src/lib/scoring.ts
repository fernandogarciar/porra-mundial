import { PrismaClient, PredictionType } from "@prisma/client";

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
  // 1. actualizar match
  const match = await prisma.match.update({
    where: { id: matchId },
    data: { homeScore, awayScore },
  });

  const result = getResult(homeScore, awayScore);

  // 2. traer predictions
  const predictions = await prisma.matchPrediction.findMany({
    where: { matchId },
    include: {
      bet: true, // 👈 IMPORTANTE
    },
  });

  // 3. actualizar puntos SOLO si bet está PAID
  for (const p of predictions) {
    if (p.bet?.status !== "PAID") continue;

    const points = p.prediction === result ? 1 : 0;

    await prisma.matchPrediction.update({
      where: { id: p.id },
      data: { points },
    });
  }

  // 4. recalcular bets afectados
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

  return match;
}