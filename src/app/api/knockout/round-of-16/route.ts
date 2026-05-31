import { generateRoundOf16 } from "@/lib/knockout";

export async function POST() {
  const result = await generateRoundOf16();

  return Response.json({
    ok: true,
    result,
  });
}