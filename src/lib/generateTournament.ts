import { prisma } from "@/lib/prisma";
import { MatchStage } from "@prisma/client";

export async function generateFullTournament() {
  const groups = ["group-a", "group-b"];

  const allMatches = [];

  // 1. OCTAVOS (8 partidos)
  const roundOf16 = [
    { stage: MatchStage.ROUND_OF_16, matchNumber: 1 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 2 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 3 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 4 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 5 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 6 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 7 },
    { stage: MatchStage.ROUND_OF_16, matchNumber: 8 },
  ];

  // 2. CUARTOS (4 partidos)
  const quarters = [
    { stage: MatchStage.QUARTER_FINAL, matchNumber: 1 },
    { stage: MatchStage.QUARTER_FINAL, matchNumber: 2 },
    { stage: MatchStage.QUARTER_FINAL, matchNumber: 3 },
    { stage: MatchStage.QUARTER_FINAL, matchNumber: 4 },
  ];

  // 3. SEMIS (2 partidos)
  const semis = [
    { stage: MatchStage.SEMI_FINAL, matchNumber: 1 },
    { stage: MatchStage.SEMI_FINAL, matchNumber: 2 },
  ];

  // 4. FINAL
  const final = [
    { stage: MatchStage.FINAL, matchNumber: 1 },
  ];

  const structure = [
    ...roundOf16,
    ...quarters,
    ...semis,
    ...final,
  ];

  // limpiar todo
  await prisma.match.deleteMany({});

  // crear todos los partidos vacíos
  const created = await prisma.match.createMany({
    data: structure.map((m) => ({
      stage: m.stage,
      matchNumber: m.matchNumber,
      matchDate: new Date(),
    })),
  });

  // 🔥 ahora conectamos el árbol
  const matches = await prisma.match.findMany();

  const get = (stage: MatchStage, number: number) =>
    matches.find((m) => m.stage === stage && m.matchNumber === number)!;

  // OCTAVOS → CUARTOS
  link(get("ROUND_OF_16", 1), get("QUARTER_FINAL", 1), 0);
  link(get("ROUND_OF_16", 2), get("QUARTER_FINAL", 1), 1);
  link(get("ROUND_OF_16", 3), get("QUARTER_FINAL", 2), 0);
  link(get("ROUND_OF_16", 4), get("QUARTER_FINAL", 2), 1);
  link(get("ROUND_OF_16", 5), get("QUARTER_FINAL", 3), 0);
  link(get("ROUND_OF_16", 6), get("QUARTER_FINAL", 3), 1);
  link(get("ROUND_OF_16", 7), get("QUARTER_FINAL", 4), 0);
  link(get("ROUND_OF_16", 8), get("QUARTER_FINAL", 4), 1);

  // CUARTOS → SEMIS
  link(get("QUARTER_FINAL", 1), get("SEMI_FINAL", 1), 0);
  link(get("QUARTER_FINAL", 2), get("SEMI_FINAL", 1), 1);
  link(get("QUARTER_FINAL", 3), get("SEMI_FINAL", 2), 0);
  link(get("QUARTER_FINAL", 4), get("SEMI_FINAL", 2), 1);

  // SEMIS → FINAL
  link(get("SEMI_FINAL", 1), get("FINAL", 1), 0);
  link(get("SEMI_FINAL", 2), get("FINAL", 1), 1);
}

async function link(from: any, to: any, slot: number) {
  await prisma.match.update({
    where: { id: from.id },
    data: {
      nextMatchId: to.id,
      nextSlot: slot,
    },
  });
}