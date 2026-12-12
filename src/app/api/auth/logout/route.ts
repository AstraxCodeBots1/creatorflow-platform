import { destroySession } from "@/lib/auth";
import { guardOrigin } from "@/lib/http";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;
  await destroySession();
  return Response.json({ ok: true });
}
