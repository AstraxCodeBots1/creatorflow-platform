import { generateIdeas } from "@/lib/ai";
import { CATEGORIES, isPlatform } from "@/lib/domain";
import { authed, jsonError, rateLimit, readJson } from "@/lib/http";
import { clampInt, text } from "@/lib/validation";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  if (!rateLimit(`gen:${user.id}`, 20, 60_000)) return jsonError("Trop de générations. Patiente une minute.", 429);
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const theme = text(body.theme, 200);
  const category = text(body.category, 60);
  if (theme.length < 2) return jsonError("Saisis un thème (2 caractères minimum).");
  if (!(CATEGORIES as readonly string[]).includes(category)) return jsonError("Catégorie invalide.");
  if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");

  const result = await generateIdeas({
    theme,
    category,
    platform: body.platform,
    count: clampInt(body.count, 3, 10, 6),
  });
  return Response.json(result);
});
