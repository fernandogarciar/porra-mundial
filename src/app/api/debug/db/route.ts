import { prisma } from "@/lib/prisma";

export async function GET() {
  const matches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  const bets = await prisma.bet.findMany({
    include: {
      user: true,
    },
  });

  return Response.json({
    count: {
      matches: matches.length,
      bets: bets.length,
    },
    matches,
    bets,
  });
}