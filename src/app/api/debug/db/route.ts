import { prisma } from "@/lib/prisma";

export async function GET() {
  const updated = await prisma.match.update({
    where: {
      id: "cmps7yxer0000z18z6bkxj7di",
    },
    data: {
      homeScore: 2,
      awayScore: 1,
    },
  });

  return Response.json(updated);
}