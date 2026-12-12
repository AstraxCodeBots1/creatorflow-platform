import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { clientIp, guardOrigin, jsonError, rateLimit, readJson } from "@/lib/http";
import { text } from "@/lib/validation";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const email = text(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 128) : "";
  if (!email || !password) return jsonError("Email et mot de passe requis.");

  if (!rateLimit(`login:${clientIp(req)}:${email}`, 10, 15 * 60 * 1000)) {
    return jsonError("Trop de tentatives. Réessaie dans quelques minutes.", 429);
  }

  try {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !ok) return jsonError("Email ou mot de passe incorrect.", 401);
    await createSession(user.id);
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return jsonError("Erreur serveur.", 500);
  }
}
