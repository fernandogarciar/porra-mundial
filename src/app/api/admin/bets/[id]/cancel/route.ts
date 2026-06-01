import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const bet = await prisma.bet.update({
    where: { id },
    data: {
      status: "CANCELLED",
    },
  });

  return Response.json(bet);
}