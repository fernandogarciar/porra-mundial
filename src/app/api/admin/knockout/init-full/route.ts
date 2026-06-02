import { prisma } from "@/lib/prisma";
import { MatchStage } from "@prisma/client";

export async function POST() {
  try {
    // evitar duplicado
    const existing = await prisma.match.findFirst({
      where: { stage: "ROUND_OF_16" },
    });

    if (existing) {
      return Response.json({
        ok: true,
        message: "Bracket already exists",
      });
    }

    // =========================
    // 1. CREATE ALL MATCHES
    // =========================

    const r16 = await prisma.match.createMany({
      data: Array.from({ length: 8 }).map((_, i) => ({
        stage: MatchStage.ROUND_OF_16,
        matchNumber: i + 1,
        homeTeamId: null,
        awayTeamId: null,
      })),
    });

    const qf = await prisma.match.createMany({
      data: Array.from({ length: 4 }).map((_, i) => ({
        stage: MatchStage.QUARTER_FINAL,
        matchNumber: i + 1,
        homeTeamId: null,
        awayTeamId: null,
      })),
    });

    const sf = await prisma.match.createMany({
      data: Array.from({ length: 2 }).map((_, i) => ({
        stage: MatchStage.SEMI_FINAL,
        matchNumber: i + 1,
        homeTeamId: null,
        awayTeamId: null,
      })),
    });

    const final = await prisma.match.createMany({
      data: [
        {
          stage: MatchStage.FINAL,
          matchNumber: 1,
          homeTeamId: null,
          awayTeamId: null,
        },
      ],
    });

    // =========================
    // 2. FETCH ALL MATCHES
    // =========================

    const matches = await prisma.match.findMany({
      orderBy: {
        createdAt: "asc",
      },
    });

    const r16Matches = matches.filter(m => m.stage === "ROUND_OF_16");
    const qfMatches = matches.filter(m => m.stage === "QUARTER_FINAL");
    const sfMatches = matches.filter(m => m.stage === "SEMI_FINAL");
    const finalMatch = matches.find(m => m.stage === "FINAL")!;

    // =========================
    // 3. CONNECT BRACKET
    // =========================

    // R16 → QF
    await prisma.match.updateMany({
      where: { id: r16Matches[0].id },
      data: { nextMatchId: qfMatches[0].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[1].id },
      data: { nextMatchId: qfMatches[0].id, nextSlot: 2 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[2].id },
      data: { nextMatchId: qfMatches[1].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[3].id },
      data: { nextMatchId: qfMatches[1].id, nextSlot: 2 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[4].id },
      data: { nextMatchId: qfMatches[2].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[5].id },
      data: { nextMatchId: qfMatches[2].id, nextSlot: 2 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[6].id },
      data: { nextMatchId: qfMatches[3].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: r16Matches[7].id },
      data: { nextMatchId: qfMatches[3].id, nextSlot: 2 },
    });

    // QF → SF
    await prisma.match.updateMany({
      where: { id: qfMatches[0].id },
      data: { nextMatchId: sfMatches[0].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: qfMatches[1].id },
      data: { nextMatchId: sfMatches[0].id, nextSlot: 2 },
    });

    await prisma.match.updateMany({
      where: { id: qfMatches[2].id },
      data: { nextMatchId: sfMatches[1].id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: qfMatches[3].id },
      data: { nextMatchId: sfMatches[1].id, nextSlot: 2 },
    });

    // SF → FINAL
    await prisma.match.updateMany({
      where: { id: sfMatches[0].id },
      data: { nextMatchId: finalMatch.id, nextSlot: 1 },
    });

    await prisma.match.updateMany({
      where: { id: sfMatches[1].id },
      data: { nextMatchId: finalMatch.id, nextSlot: 2 },
    });

    return Response.json({
      ok: true,
      message: "Full bracket created",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { ok: false, error: "Failed to create bracket" },
      { status: 500 }
    );
  }
}