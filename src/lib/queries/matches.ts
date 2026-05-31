import { prisma } from "@/lib/prisma";

export function getMatches() {
  return prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: {
      matchDate: "asc",
    },
  });
}

export function getMatchById(id: string) {
  return prisma.match.findUnique({
    where: { id },
    include: {
      homeTeam: true,
      awayTeam: true,
      matchPredictions: true,
    },
  });
}

export function getAdminMatches() {
  return prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
      matchPredictions: true,
    },
    orderBy: {
      matchDate: "asc",
    },
  });
}