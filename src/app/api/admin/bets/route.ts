import { prisma } from "@/lib/prisma";

export async function GET() {
  const bets = await prisma.bet.findMany({
    where: {
      deletedAt: null,
    },
    include: {
      user: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return Response.json(bets);
}