import { prisma } from "@/lib/prisma";
import { BetStatus } from "@prisma/client";

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const bet = await prisma.bet.update({
    where: { id: params.id },
    data: {
      status: BetStatus.CANCELLED,
      deletedAt: new Date(),
    },
  });

  return Response.json(bet);
}