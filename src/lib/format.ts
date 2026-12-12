import type {
  CreationContent,
  CreationType,
  IdeaContent,
  ScriptContent,
  TitlePackContent,
} from "./domain";

// Mise en forme texte (copier / coller) des différents contenus.

export function scriptToText(title: string, c: ScriptContent): string {
  const scenes = c.scenes
    .map(
      (s, i) =>
        `SCÈNE ${i + 1} — ${s.title} (${s.seconds}s)\nNarration : ${s.narration}\nVisuel : ${s.visual}`,
    )
    .join("\n\n");
  return [`${title}`, `ACCROCHE\n${c.hook}`, scenes, `CONCLUSION\n${c.conclusion}`]
    .filter(Boolean)
    .join("\n\n");
}

export function titlePackToText(c: TitlePackContent): string {
  return [
    `TITRES\n${c.titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}`,
    `DESCRIPTION\n${c.description}`,
    `HASHTAGS\n${c.hashtags.join(" ")}`,
  ].join("\n\n");
}

export function ideaToText(title: string, c: IdeaContent): string {
  return [title, c.format && `Format : ${c.format}`, c.hook && `Accroche : ${c.hook}`, c.description]
    .filter(Boolean)
    .join("\n");
}

export function creationToText(type: CreationType, title: string, content: CreationContent): string {
  if (type === "script") return scriptToText(title, content as ScriptContent);
  if (type === "title") return titlePackToText(content as TitlePackContent);
  return ideaToText(title, content as IdeaContent);
}
