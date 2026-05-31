import { prisma } from "@/lib/prisma";

export async function GET() {
  const matches = await prisma.match.findMany({
    orderBy: {
      matchNumber: "asc",
    },

    // 👇 AQUÍ VA LA MEJORA
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  const grouped = {
    ROUND_OF_16: [],
    QUARTER_FINAL: [],
    SEMI_FINAL: [],
    FINAL: [],
  };

  for (const match of matches) {
    grouped[match.stage]?.push({
      id: match.id,
      matchNumber: match.matchNumber,

      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,

      homeScore: match.homeScore,
      awayScore: match.awayScore,
    });
  }

  return Response.json({
    ok: true,
    tree: grouped,
  });
}