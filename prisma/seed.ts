import { PrismaClient, MatchStage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🧹 FULL RESET DB");

  // =========================
  // CLEAN (orden correcto FK)
  // =========================

  await prisma.matchPrediction.deleteMany();
  await prisma.knockoutPrediction.deleteMany();
  await prisma.tournamentPrediction.deleteMany();
  await prisma.pichichiPrediction.deleteMany();

  await prisma.bet.deleteMany();
  await prisma.match.deleteMany();

  await prisma.user.deleteMany();
  await prisma.team.deleteMany();
  await prisma.group.deleteMany();

  console.log("🧹 DB CLEANED");

  // =========================
  // GROUPS
  // =========================

  const groupA = await prisma.group.create({
    data: { id: "group-a", name: "A" },
  });

  const groupB = await prisma.group.create({
    data: { id: "group-b", name: "B" },
  });

  // =========================
  // TEAMS
  // =========================

  const esp = await prisma.team.create({ data: { name: "Spain", code: "ESP", groupId: groupA.id } });
  const fra = await prisma.team.create({ data: { name: "France", code: "FRA", groupId: groupA.id } });
  const ger = await prisma.team.create({ data: { name: "Germany", code: "GER", groupId: groupA.id } });
  const eng = await prisma.team.create({ data: { name: "England", code: "ENG", groupId: groupA.id } });

  const bra = await prisma.team.create({ data: { name: "Brazil", code: "BRA", groupId: groupB.id } });
  const arg = await prisma.team.create({ data: { name: "Argentina", code: "ARG", groupId: groupB.id } });
  const por = await prisma.team.create({ data: { name: "Portugal", code: "POR", groupId: groupB.id } });
  const ita = await prisma.team.create({ data: { name: "Italy", code: "ITA", groupId: groupB.id } });

  // =========================
  // USER
  // =========================

  const user = await prisma.user.upsert({
    where: { email: "test@test.com" },
    update: {},
    create: { email: "test@test.com" },
  });

  // =========================
  // BET
  // =========================

  const bet = await prisma.bet.create({
    data: {
      userId: user.id,
      status: "PAID", // IMPORTANTE para admin flow
      totalPoints: 0,
    },
  });

  console.log("✅ Bet created:", bet.id);

  // =========================
  // MATCHES
  // =========================

  const matchesData = [
    [esp, fra],
    [ger, eng],
    [esp, ger],
    [fra, eng],
    [esp, eng],
    [fra, ger],

    [bra, arg],
    [por, ita],
    [bra, por],
    [arg, ita],
    [bra, ita],
    [arg, por],
  ];

  await prisma.match.createMany({
    data: matchesData.map((m, index) => ({
      homeTeamId: m[0].id,
      awayTeamId: m[1].id,
      stage: MatchStage.GROUP,
      matchNumber: index + 1,
      matchDate: new Date(),
    })),
  });

  // =========================
  // MATCH FOR TEST PREDICTION
  // =========================

  const firstMatch = await prisma.match.findFirst({
    orderBy: { matchNumber: "asc" },
  });

  if (!firstMatch) {
    throw new Error("No matches created");
  }

  await prisma.matchPrediction.create({
    data: {
      betId: bet.id,
      matchId: firstMatch.id,
      prediction: "HOME",
    },
  });

  console.log("✅ Match prediction created");
  console.log("🚀 SEED COMPLETED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });