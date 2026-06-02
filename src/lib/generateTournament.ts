import { MatchStage } from "@prisma/client";
import { prisma } from "./prisma";

export async function generateTournament() {
  console.log("🏗 Generating knockout bracket");

  // limpiar knockout anterior
  await prisma.match.deleteMany({
    where: {
      stage: {
        in: [
          MatchStage.ROUND_OF_32,
          MatchStage.ROUND_OF_16,
          MatchStage.QUARTER_FINAL,
          MatchStage.SEMI_FINAL,
          MatchStage.FINAL,
        ],
      },
    },
  });

  // =========================
  // ROUND OF 32
  // =========================

  const round32 = [];

  for (let i = 1; i <= 16; i++) {
    const match = await prisma.match.create({
      data: {
        stage: MatchStage.ROUND_OF_32,
        matchNumber: i,
      },
    });

    round32.push(match);
  }

  // =========================
  // ROUND OF 16
  // =========================

  const round16 = [];

  for (let i = 1; i <= 8; i++) {
    const match = await prisma.match.create({
      data: {
        stage: MatchStage.ROUND_OF_16,
        matchNumber: i,
      },
    });

    round16.push(match);
  }

  // =========================
  // QUARTERS
  // =========================

  const quarters = [];

  for (let i = 1; i <= 4; i++) {
    const match = await prisma.match.create({
      data: {
        stage: MatchStage.QUARTER_FINAL,
        matchNumber: i,
      },
    });

    quarters.push(match);
  }

  // =========================
  // SEMIS
  // =========================

  const semis = [];

  for (let i = 1; i <= 2; i++) {
    const match = await prisma.match.create({
      data: {
        stage: MatchStage.SEMI_FINAL,
        matchNumber: i,
      },
    });

    semis.push(match);
  }

  // =========================
  // FINAL
  // =========================

  const final = await prisma.match.create({
    data: {
      stage: MatchStage.FINAL,
      matchNumber: 1,
    },
  });

  // =========================
  // LINK ROUND32 → ROUND16
  // =========================

  for (let i = 0; i < 16; i++) {
    await prisma.match.update({
      where: { id: round32[i].id },
      data: {
        nextMatchId: round16[Math.floor(i / 2)].id,
        nextSlot: i % 2 === 0 ? 1 : 2,
      },
    });
  }

  // =========================
  // LINK ROUND16 → QUARTERS
  // =========================

  for (let i = 0; i < 8; i++) {
    await prisma.match.update({
      where: { id: round16[i].id },
      data: {
        nextMatchId: quarters[Math.floor(i / 2)].id,
        nextSlot: i % 2 === 0 ? 1 : 2,
      },
    });
  }

  // =========================
  // LINK QUARTERS → SEMIS
  // =========================

  for (let i = 0; i < 4; i++) {
    await prisma.match.update({
      where: { id: quarters[i].id },
      data: {
        nextMatchId: semis[Math.floor(i / 2)].id,
        nextSlot: i % 2 === 0 ? 1 : 2,
      },
    });
  }

  // =========================
  // LINK SEMIS → FINAL
  // =========================

  for (let i = 0; i < 2; i++) {
    await prisma.match.update({
      where: { id: semis[i].id },
      data: {
        nextMatchId: final.id,
        nextSlot: i % 2 === 0 ? 1 : 2,
      },
    });
  }

  console.log("✅ Knockout generated");
}