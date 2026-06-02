import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const teams = await prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return Response.json(teams);
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}