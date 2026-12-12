import {
  parseGeneratedIdea,
  parseScriptContent,
  parseTitlePackContent,
} from "@/lib/content";
import type { GeneratedIdea, ScriptContent, TitlePackContent } from "@/lib/domain";
import { isObj } from "@/lib/validation";
import { localIdeas, localScript, localTitles } from "./local";
import { SYSTEM_PROMPT, ideasPrompt, scriptPrompt, titlesPrompt } from "./prompts";
import { callModel, isAiConfigured } from "./provider";
import type { GenerateResult, IdeasInput, ScriptInput, TitlesInput } from "./types";

export { isAiConfigured };

/**
 * Appelle l'IA si elle est configurée ; sinon (ou en cas d'échec) bascule sur le moteur local.
 * Le résultat indique toujours quel moteur a été utilisé, pour ne jamais tromper l'utilisateur.
 */
async function run<T>(prompt: string, parse: (raw: unknown) => T | null, local: () => T): Promise<GenerateResult<T>> {
  if (!isAiConfigured()) return { engine: "local", data: local() };
  try {
    const raw = await callModel(SYSTEM_PROMPT, prompt);
    const data = parse(raw);
    if (!data) throw new Error("Réponse IA au format inattendu");
    return { engine: "ai", data };
  } catch (e) {
    console.error("[ai] échec, bascule sur le moteur local :", e instanceof Error ? e.message : e);
    return {
      engine: "local",
      warning: "Le service IA n'a pas répondu correctement : résultat généré par le moteur local.",
      data: local(),
    };
  }
}

export function generateIdeas(i: IdeasInput) {
  return run<GeneratedIdea[]>(
    ideasPrompt(i),
    (raw) => {
      if (!isObj(raw) || !Array.isArray(raw.ideas)) return null;
      const ideas = raw.ideas
        .map(parseGeneratedIdea)
        .filter((x): x is GeneratedIdea => x !== null)
        .slice(0, i.count);
      return ideas.length ? ideas : null;
    },
    () => localIdeas(i),
  );
}

export function generateScript(i: ScriptInput) {
  return run<ScriptContent>(scriptPrompt(i), parseScriptContent, () => localScript(i));
}

export function generateTitles(i: TitlesInput) {
  return run<TitlePackContent>(titlesPrompt(i), parseTitlePackContent, () => localTitles(i));
}
