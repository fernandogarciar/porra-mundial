import { prisma } from "@/lib/prisma";
import { MatchStage } from "@prisma/client";

export async function POST() {
  try {
    // evitar duplicados
    const existing = await prisma.match.findFirst({
      where: { stage: "ROUND_OF_16" },
    });

    if (existing) {
      return Response.json({
        ok: true,
        message: "Knockout already initialized",
      });
    }

    // crear 8 partidos de dieciseisavos vacíos
    const matches = Array.from({ length: 8 }).map((_, i) => ({
      stage: MatchStage.ROUND_OF_16,
      matchNumber: i + 1,
      homeTeamId: null,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      nextMatchId: null,
      nextSlot: null,
      matchDate: new Date(),
    }));

    await prisma.match.createMany({
      data: matches,
    });

    return Response.json({
      ok: true,
      message: "ROUND_OF_16 created",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { ok: false, error: "Failed to init knockout" },
      { status: 500 }
    );
  }
}