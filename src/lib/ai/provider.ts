// Fournisseur IA compatible OpenAI (/chat/completions).
// Fonctionne avec OpenAI, et avec tout service compatible (Groq, Together, OpenRouter, Mistral…)
// en changeant AI_BASE_URL et AI_MODEL. La clé reste uniquement côté serveur.

export function isAiConfigured(): boolean {
  return Boolean(process.env.AI_API_KEY);
}

export async function callModel(system: string, user: string): Promise<unknown> {
  const key = process.env.AI_API_KEY;
  if (!key) throw new Error("AI_API_KEY manquante");
  const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.9,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(50_000),
  });
  if (!res.ok) throw new Error(`Réponse IA HTTP ${res.status}`);
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error("Réponse IA vide");
  return JSON.parse(content);
}
