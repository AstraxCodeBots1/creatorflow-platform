import { generateTitles } from "@/lib/ai";
import { TONES, isPlatform } from "@/lib/domain";
import { authed, jsonError, rateLimit, readJson } from "@/lib/http";
import { text } from "@/lib/validation";

export const maxDuration = 60;

export const POST = authed(async (req, user) => {
  if (!rateLimit(`gen:${user.id}`, 20, 60_000)) return jsonError("Trop de générations. Patiente une minute.", 429);
  const body = await readJson(req);
  if (!body) return jsonError("Requête invalide.");

  const topic = text(body.topic, 200);
  const tone = text(body.tone, 30);
  if (topic.length < 2) return jsonError("Saisis un sujet (2 caractères minimum).");
  if (!(TONES as readonly string[]).includes(tone)) return jsonError("Ton invalide.");
  if (!isPlatform(body.platform)) return jsonError("Plateforme invalide.");

  const result = await generateTitles({ topic, tone, platform: body.platform });
  return Response.json(result);
});
