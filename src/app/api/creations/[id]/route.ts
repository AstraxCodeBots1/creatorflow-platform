import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { creations } from "@/db/schema";
import { parseContent } from "@/lib/content";
import { toCreationDTO } from "@/lib/data";
import { isCreationType, isPlatform } from "@/lib/domain";
import { authedWithId, jsonError, readJson } from "@/lib/http";
import { text } from "@/lib/validation";

export const PATCH = authedWithId(async (req, user, id) => {
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const [existing] = await db
    .select()
    .from(creations)
    .where(and(eq(creations.id, id), eq(creations.userId, user.id)))
    .limit(1);
  if (!existing) return jsonError("Création introuvable.", 404);

  const patch: Partial<typeof creations.$inferInsert> = { updatedAt: new Date() };

  if (body.title !== undefined) {
    const title = text(body.title, 150);
    if (!title) return jsonError("Le titre est requis.");
    patch.title = title;
  }
  if (body.platform !== undefined) {
    if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");
    patch.platform = body.platform;
  }
  if (body.category !== undefined) patch.category = text(body.category, 60) || null;
  if (body.content !== undefined) {
    if (!isCreationType(existing.type)) return jsonError("Type invalide.", 500);
    const content = parseContent(existing.type, body.content);
    if (!content) return jsonError("Contenu invalide ou incomplet.");
    patch.content = content;
  }

  const [row] = await db
    .update(creations)
    .set(patch)
    .where(and(eq(creations.id, id), eq(creations.userId, user.id)))
    .returning();
  return Response.json({ creation: toCreationDTO(row) });
});

export const DELETE = authedWithId(async (_req, user, id) => {
  const deleted = await db
    .delete(creations)
    .where(and(eq(creations.id, id), eq(creations.userId, user.id)))
    .returning({ id: creations.id });
  if (!deleted.length) return jsonError("Création introuvable.", 404);
  return Response.json({ ok: true });
});
