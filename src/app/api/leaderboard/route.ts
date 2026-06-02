import { prisma } from "@/lib/prisma";

export async function GET() {
  const bets = await prisma.bet.findMany({
    where: {
      status: "PAID",
    },
    include: {
      user: true,
    },
    orderBy: {
      totalPoints: "desc",
    },
  });

  const leaderboard = bets.map((bet, index) => ({
    userId: bet.userId,
    email: bet.user.email,
    totalPoints: bet.totalPoints,
    position: index + 1,
  }));

  return Response.json(leaderboard);
}