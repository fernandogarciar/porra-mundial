import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const bet = await prisma.bet.update({
    where: { id: params.id },
    data: {
      status: "CANCELLED",
    },
  });

  return Response.json(bet);
}