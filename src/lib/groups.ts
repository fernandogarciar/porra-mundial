import { prisma } from "@/lib/prisma";
import { MatchStage } from "@prisma/client";

export async function generateGroupMatches(groupId: string) {
  const teams = await prisma.team.findMany({
    where: { groupId },
  });

  const matches = [];
  let matchNumber = 1;

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      matches.push({
        id: `${groupId}-m${matchNumber}`,
        homeTeamId: teams[i].id,
        awayTeamId: teams[j].id,
        stage: MatchStage.GROUP,
        matchNumber: matchNumber++,
        matchDate: new Date(),
      });
    }
  }

  await prisma.match.createMany({
    data: matches,
  });

  return matches;
}