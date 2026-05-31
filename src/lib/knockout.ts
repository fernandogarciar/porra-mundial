import { prisma } from "@/lib/prisma";
import { calculateGroupStandings } from "@/lib/standings";
import { MatchStage } from "@prisma/client";

export async function generateRoundOf16() {
  const groupA = await calculateGroupStandings("group-a");
  const groupB = await calculateGroupStandings("group-b");

  const firstA = groupA[0];
  const secondA = groupA[1];

  const firstB = groupB[0];
  const secondB = groupB[1];

  // limpiar octavos
  await prisma.match.deleteMany({
    where: { stage: MatchStage.ROUND_OF_16 },
  });

  // crear octavos con "links" a cuartos
  const matches = await prisma.match.createMany({
    data: [
      // R16-1 → QF-1 (slot 0)
      {
        stage: MatchStage.ROUND_OF_16,
        matchNumber: 1,
        homeTeamId: firstA.teamId,
        awayTeamId: secondB.teamId,
        matchDate: new Date(),
        parentMatchId: "QF-1",
        parentSlot: 0,
      },

      // R16-2 → QF-1 (slot 1)
      {
        stage: MatchStage.ROUND_OF_16,
        matchNumber: 2,
        homeTeamId: firstB.teamId,
        awayTeamId: secondA.teamId,
        matchDate: new Date(),
        parentMatchId: "QF-1",
        parentSlot: 1,
      },

      // R16-3 → QF-2
      {
        stage: MatchStage.ROUND_OF_16,
        matchNumber: 3,
        homeTeamId: groupA[2].teamId,
        awayTeamId: groupB[2].teamId,
        matchDate: new Date(),
        parentMatchId: "QF-2",
        parentSlot: 0,
      },

      // R16-4 → QF-2
      {
        stage: MatchStage.ROUND_OF_16,
        matchNumber: 4,
        homeTeamId: groupA[3].teamId,
        awayTeamId: groupB[3].teamId,
        matchDate: new Date(),
        parentMatchId: "QF-2",
        parentSlot: 1,
      },
    ],
  });

  return matches;
}