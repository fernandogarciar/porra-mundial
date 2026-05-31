import { prisma } from "@/lib/prisma";

export function getLeaderboard() {
  return prisma.bet.findMany({
    where: {
      deletedAt: null,
      status: "PAID",
    },
    include: {
      user: true,
    },
    orderBy: {
      totalPoints: "desc",
    },
  });
}