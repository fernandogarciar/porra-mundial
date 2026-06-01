import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const bet = await prisma.bet.update({
    where: { id: params.id },
    data: {
      status: "PAID",
    },
  });

  return Response.json(bet);
}