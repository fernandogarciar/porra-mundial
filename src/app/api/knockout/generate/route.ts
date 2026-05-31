import { generateFullTournament } from "@/lib/generateTournament";

export async function POST() {
  await generateFullTournament();

  return Response.json({
    ok: true,
    message: "Tournament generated",
  });
}