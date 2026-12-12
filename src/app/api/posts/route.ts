import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { creations, posts } from "@/db/schema";
import { toPostDTO } from "@/lib/data";
import { isPlatform, isPostStatus } from "@/lib/domain";
import { authed, jsonError, readJson } from "@/lib/http";
import { UUID_RE, isValidDate, text } from "@/lib/validation";

const MAX_PER_USER = 5000;

export const POST = authed(async (req, user) => {
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const title = text(body.title, 150);
  if (!title) return jsonError("Le titre est requis.");
  if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");
  const status = body.status === undefined ? "idea" : body.status;
  if (!isPostStatus(status)) return jsonError("Statut invalide.");

  let scheduledDate: string | null = null;
  if (body.scheduledDate !== undefined && body.scheduledDate !== null && body.scheduledDate !== "") {
    if (!isValidDate(body.scheduledDate)) return jsonError("Date invalide.");
    scheduledDate = body.scheduledDate;
  }

  let creationId: string | null = null;
  if (body.creationId) {
    if (typeof body.creationId !== "string" || !UUID_RE.test(body.creationId)) return jsonError("Création invalide.");
    const [owned] = await db
      .select({ id: creations.id })
      .from(creations)
      .where(and(eq(creations.id, body.creationId), eq(creations.userId, user.id)))
      .limit(1);
    if (!owned) return jsonError("Création introuvable.", 404);
    creationId = owned.id;
  }

  const [{ total }] = await db.select({ total: count() }).from(posts).where(eq(posts.userId, user.id));
  if (total >= MAX_PER_USER) return jsonError("Limite du calendrier atteinte.", 403);

  const [row] = await db
    .insert(posts)
    .values({
      userId: user.id,
      title,
      platform: body.platform,
      status,
      scheduledDate,
      notes: text(body.notes, 2000),
      creationId,
    })
    .returning();
  return Response.json({ post: toPostDTO(row) }, { status: 201 });
});
