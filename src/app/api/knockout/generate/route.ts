import { generateTournament } from "@/lib/generateTournament";

export async function POST() {
  try {
    await generateTournament();

    return Response.json({
      ok: true,
      message: "Knockout generated",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        ok: false,
        error: "Failed to generate knockout",
      },
      {
        status: 500,
      }
    );
  }
}