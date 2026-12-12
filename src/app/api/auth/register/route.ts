import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";
import { clientIp, guardOrigin, jsonError, rateLimit, readJson } from "@/lib/http";
import { EMAIL_RE, text } from "@/lib/validation";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return jsonError("Trop de tentatives. Réessaie plus tard.", 429);
  }
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const name = text(body.name, 60);
  const email = text(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  if (!name) return jsonError("Indique ton nom.");
  if (!EMAIL_RE.test(email)) return jsonError("Adresse email invalide.");
  if (password.length < 8 || password.length > 128) {
    return jsonError("Le mot de passe doit contenir entre 8 et 128 caractères.");
  }

  try {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) return jsonError("Un compte existe déjà avec cet email.", 409);

    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash: await hashPassword(password) })
      .returning({ id: users.id });
    await createSession(user.id);
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return jsonError("Erreur serveur.", 500);
  }
}
