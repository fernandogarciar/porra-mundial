import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      matchId,
      homeTeamId,
      awayTeamId,
      matchDate,
    } = body;

    const match = await prisma.match.update({
      where: { id: matchId },
      data: {
        homeTeamId,
        awayTeamId,
        matchDate: matchDate ? new Date(matchDate) : undefined,
      },
    });

    return Response.json({
      ok: true,
      match,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { ok: false, error: "Failed to update match" },
      { status: 500 }
    );
  }
}