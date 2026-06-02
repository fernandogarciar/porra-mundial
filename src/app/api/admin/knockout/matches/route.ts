import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const matches = await prisma.match.findMany({
      where: {
        stage: {
          in: [
            "ROUND_OF_16",
            "QUARTER_FINAL",
            "SEMI_FINAL",
            "FINAL",
          ],
        },
      },
      orderBy: {
        matchNumber: "asc",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
    });

    return Response.json(matches);
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}