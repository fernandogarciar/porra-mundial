/*export async function POST(req: Request) {
  const body = await req.json();

  return Response.json({
    ok: true,
    received: body,
  });

import { updateMatchAndScore } from "@/lib/scoring";
import { progressMatch } from "@/lib/progression";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { homeScore, awayScore } = await req.json();

  const match = await updateMatchAndScore(
    params.id,
    homeScore,
    awayScore
  );

  await progressMatch(match.id);

  return Response.json({
    ok: true,
    match,
  });
}*/

import { updateMatchAndScore } from "@/lib/scoring";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const { homeScore, awayScore } = await req.json();

  const match = await updateMatchAndScore(
    id,
    homeScore,
    awayScore
  );

  return Response.json({
    ok: true,
    match,
  });
}