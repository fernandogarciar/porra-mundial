import { prisma } from "@/lib/prisma";

export async function updateMatchAndScore(
  matchId: string,
  homeScore: number,
  awayScore: number
) {
  return prisma.match.update({
    where: { id: matchId },
    data: {
      homeScore,
      awayScore,
    },
  });
}
/*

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
  // 1. actualizar resultado del partido
  const match = await prisma.match.update({
    where: { id: matchId },
    data: { homeScore, awayScore },
  });

  const result = getResult(homeScore, awayScore);

  // 2. traer predicciones del partido
  const predictions = await prisma.matchPrediction.findMany({
    where: { matchId },
  });

  // 3. recalcular puntos
  for (const p of predictions) {
    const points = p.prediction === result ? 1 : 0;

    await prisma.matchPrediction.update({
      where: { id: p.id },
      data: { points },
    });
  }

  // 4. recalcular bet totals
  const betIds = [...new Set(predictions.map((p) => p.betId))];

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
}*/