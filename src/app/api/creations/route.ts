import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { creations } from "@/db/schema";
import { parseContent } from "@/lib/content";
import { toCreationDTO } from "@/lib/data";
import { isCreationType, isPlatform } from "@/lib/domain";
import { authed, jsonError, readJson } from "@/lib/http";
import { text } from "@/lib/validation";

const MAX_PER_USER = 2000;

export const POST = authed(async (req, user) => {
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");
  if (!isCreationType(body.type)) return jsonError("Type invalide.");
  if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");

  const title = text(body.title, 150);
  if (!title) return jsonError("Le titre est requis.");
  const content = parseContent(body.type, body.content);
  if (!content) return jsonError("Contenu invalide ou incomplet.");

  const [{ total }] = await db.select({ total: count() }).from(creations).where(eq(creations.userId, user.id));
  if (total >= MAX_PER_USER) return jsonError("Limite de la bibliothèque atteinte.", 403);

  const [row] = await db
    .insert(creations)
    .values({
      userId: user.id,
      type: body.type,
      title,
      platform: body.platform,
      category: text(body.category, 60) || null,
      content,
    })
    .returning();
  return Response.json({ creation: toCreationDTO(row) }, { status: 201 });
});
