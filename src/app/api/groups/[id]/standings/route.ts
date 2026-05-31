import { calculateGroupStandings } from "@/lib/standings";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const standings = await calculateGroupStandings(params.id);

  return Response.json({
    ok: true,
    standings,
  });
}