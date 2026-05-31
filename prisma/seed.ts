import { PrismaClient, MatchStage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // limpiar
  await prisma.match.deleteMany();
  await prisma.team.deleteMany();
  await prisma.group.deleteMany();

  // =========================
  // GROUPS
  // =========================

  const groupA = await prisma.group.create({
    data: {
      id: "group-a",
      name: "A",
    },
  });

  const groupB = await prisma.group.create({
    data: {
      id: "group-b",
      name: "B",
    },
  });

  // =========================
  // TEAMS
  // =========================

  // GROUP A
  const esp = await prisma.team.create({
    data: {
      name: "Spain",
      code: "ESP",
      groupId: groupA.id,
    },
  });

  const fra = await prisma.team.create({
    data: {
      name: "France",
      code: "FRA",
      groupId: groupA.id,
    },
  });

  const ger = await prisma.team.create({
    data: {
      name: "Germany",
      code: "GER",
      groupId: groupA.id,
    },
  });

  const eng = await prisma.team.create({
    data: {
      name: "England",
      code: "ENG",
      groupId: groupA.id,
    },
  });

  // GROUP B
  const bra = await prisma.team.create({
    data: {
      name: "Brazil",
      code: "BRA",
      groupId: groupB.id,
    },
  });

  const arg = await prisma.team.create({
    data: {
      name: "Argentina",
      code: "ARG",
      groupId: groupB.id,
    },
  });

  const por = await prisma.team.create({
    data: {
      name: "Portugal",
      code: "POR",
      groupId: groupB.id,
    },
  });

  const ita = await prisma.team.create({
    data: {
      name: "Italy",
      code: "ITA",
      groupId: groupB.id,
    },
  });

  // =========================
  // MATCHES GROUP A
  // =========================

  const matches = [
    // GROUP A
    [esp, fra],
    [ger, eng],
    [esp, ger],
    [fra, eng],
    [esp, eng],
    [fra, ger],

    // GROUP B
    [bra, arg],
    [por, ita],
    [bra, por],
    [arg, ita],
    [bra, ita],
    [arg, por],
  ];

  await prisma.match.createMany({
    data: matches.map((m, index) => ({
      homeTeamId: m[0].id,
      awayTeamId: m[1].id,
      stage: MatchStage.GROUP,
      matchNumber: index + 1,
      matchDate: new Date(),
    })),
  });

  console.log("✅ Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });