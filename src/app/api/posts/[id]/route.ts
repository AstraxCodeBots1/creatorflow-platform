import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { creations, posts } from "@/db/schema";
import { toPostDTO } from "@/lib/data";
import { isPlatform, isPostStatus } from "@/lib/domain";
import { authedWithId, jsonError, readJson } from "@/lib/http";
import { UUID_RE, isValidDate, text } from "@/lib/validation";

export const PATCH = authedWithId(async (req, user, id) => {
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const patch: Partial<typeof posts.$inferInsert> = { updatedAt: new Date() };

  if (body.title !== undefined) {
    const title = text(body.title, 150);
    if (!title) return jsonError("Le titre est requis.");
    patch.title = title;
  }
  if (body.platform !== undefined) {
    if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");
    patch.platform = body.platform;
  }
  if (body.status !== undefined) {
    if (!isPostStatus(body.status)) return jsonError("Statut invalide.");
    patch.status = body.status;
  }
  if (body.scheduledDate !== undefined) {
    if (body.scheduledDate === null || body.scheduledDate === "") patch.scheduledDate = null;
    else if (isValidDate(body.scheduledDate)) patch.scheduledDate = body.scheduledDate;
    else return jsonError("Date invalide.");
  }
  if (body.notes !== undefined) patch.notes = text(body.notes, 2000);
  if (body.creationId !== undefined) {
    if (!body.creationId) patch.creationId = null;
    else {
      if (typeof body.creationId !== "string" || !UUID_RE.test(body.creationId)) return jsonError("Création invalide.");
      const [owned] = await db
        .select({ id: creations.id })
        .from(creations)
        .where(and(eq(creations.id, body.creationId), eq(creations.userId, user.id)))
        .limit(1);
      if (!owned) return jsonError("Création introuvable.", 404);
      patch.creationId = owned.id;
    }
  }

  const [row] = await db
    .update(posts)
    .set(patch)
    .where(and(eq(posts.id, id), eq(posts.userId, user.id)))
    .returning();
  if (!row) return jsonError("Publication introuvable.", 404);
  return Response.json({ post: toPostDTO(row) });
});

export const DELETE = authedWithId(async (_req, user, id) => {
  const deleted = await db
    .delete(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, user.id)))
    .returning({ id: posts.id });
  if (!deleted.length) return jsonError("Publication introuvable.", 404);
  return Response.json({ ok: true });
});
