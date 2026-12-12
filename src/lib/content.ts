import {
  type CreationContent,
  type CreationType,
  type GeneratedIdea,
  type IdeaContent,
  type ScriptContent,
  type ScriptScene,
  type TitlePackContent,
} from "./domain";
import { clampInt, isObj, text } from "./validation";

// Normalisation / validation des contenus. Utilisé à la fois pour les sorties de l'IA
// et pour les données envoyées par le client avant écriture en base.

export function normalizeHashtag(raw: string): string {
  const t = raw.replace(/[^\p{L}\p{N}_]/gu, "").slice(0, 50);
  return t ? `#${t}` : "";
}

export function parseIdeaContent(v: unknown): IdeaContent | null {
  if (!isObj(v)) return null;
  const hook = text(v.hook, 300);
  const description = text(v.description, 1000);
  if (!hook && !description) return null;
  return { hook, description, format: text(v.format, 80) };
}

export function parseGeneratedIdea(v: unknown): GeneratedIdea | null {
  const content = parseIdeaContent(v);
  if (!content || !isObj(v)) return null;
  const title = text(v.title, 150);
  return title ? { title, ...content } : null;
}

export function parseScriptContent(v: unknown): ScriptContent | null {
  if (!isObj(v)) return null;
  const hook = text(v.hook, 500);
  const rawScenes = Array.isArray(v.scenes) ? v.scenes.slice(0, 12) : [];
  const scenes: ScriptScene[] = [];
  for (const s of rawScenes) {
    if (!isObj(s)) continue;
    const narration = text(s.narration, 1500);
    const visual = text(s.visual, 800);
    if (!narration && !visual) continue;
    scenes.push({
      title: text(s.title, 100) || `Scène ${scenes.length + 1}`,
      narration,
      visual,
      seconds: clampInt(s.seconds, 1, 300, 5),
    });
  }
  if (!hook || scenes.length === 0) return null;
  const total = scenes.reduce((n, s) => n + s.seconds, 0);
  return { hook, scenes, conclusion: text(v.conclusion, 800), duration: clampInt(v.duration, 5, 600, total) };
}

export function parseTitlePackContent(v: unknown): TitlePackContent | null {
  if (!isObj(v)) return null;
  const titles = (Array.isArray(v.titles) ? v.titles : [])
    .map((t) => text(t, 150))
    .filter(Boolean)
    .slice(0, 10);
  if (titles.length === 0) return null;
  const rawTags: string[] = Array.isArray(v.hashtags)
    ? v.hashtags.filter((h): h is string => typeof h === "string")
    : typeof v.hashtags === "string"
      ? v.hashtags.split(/[\s,]+/)
      : [];
  const hashtags = Array.from(new Set(rawTags.map(normalizeHashtag).filter(Boolean))).slice(0, 30);
  return { titles, description: text(v.description, 5000), hashtags };
}

export function parseContent(type: CreationType, v: unknown): CreationContent | null {
  switch (type) {
    case "idea":
      return parseIdeaContent(v);
    case "script":
      return parseScriptContent(v);
    case "title":
      return parseTitlePackContent(v);
  }
}
