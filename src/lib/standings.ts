import { prisma } from "@/lib/prisma";

type Standing = {
  teamId: string;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  diff: number;
};

export async function calculateGroupStandings(groupId: string) {
  const teams = await prisma.team.findMany({
    where: { groupId },
  });

  const teamIds = teams.map((t) => t.id);

  const matches = await prisma.match.findMany({
    where: {
      stage: "GROUP",
      OR: [
        {
          homeTeamId: {
            in: teamIds,
          },
        },
        {
          awayTeamId: {
            in: teamIds,
          },
        },
      ],
    },
  });

  const table: Record<string, Standing> = {};

  // init
  for (const team of teams) {
    table[team.id] = {
      teamId: team.id,
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      diff: 0,
    };
  }

  // process matches
  for (const match of matches) {
    if (
      match.homeScore == null ||
      match.awayScore == null
    ) {
      continue;
    }

    const home = table[match.homeTeamId!];
    const away = table[match.awayTeamId!];

    home.goalsFor += match.homeScore;
    home.goalsAgainst += match.awayScore;

    away.goalsFor += match.awayScore;
    away.goalsAgainst += match.homeScore;

    // points
    if (match.homeScore > match.awayScore) {
      home.points += 3;
    } else if (match.homeScore < match.awayScore) {
      away.points += 3;
    } else {
      home.points += 1;
      away.points += 1;
    }
  }

  // diff
  Object.values(table).forEach((t) => {
    t.diff = t.goalsFor - t.goalsAgainst;
  });

  // sort
  const sorted = Object.values(table).sort(
    (a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }

      if (b.diff !== a.diff) {
        return b.diff - a.diff;
      }

      return b.goalsFor - a.goalsFor;
    }
  );

  return sorted;
}