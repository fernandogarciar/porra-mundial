import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: betId } = await context.params;

    const body = await req.json();
    const { matchId, prediction } = body;

    if (!matchId || !prediction) {
      return Response.json(
        { ok: false, error: "matchId y prediction son obligatorios" },
        { status: 400 }
      );
    }

    const bet = await prisma.bet.findUnique({
      where: { id: betId },
    });

    if (!bet) {
      return Response.json(
        { ok: false, error: "Bet no encontrada" },
        { status: 404 }
      );
    }

    const matchPrediction = await prisma.matchPrediction.upsert({
      where: {
        betId_matchId: {
          betId,
          matchId,
        },
      },
      update: { prediction },
      create: { betId, matchId, prediction },
    });

    return Response.json({
      ok: true,
      matchPrediction,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { ok: false, error: "Error interno" },
      { status: 500 }
    );
  }
}