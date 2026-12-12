"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { CATEGORIES, PLATFORMS, type GeneratedIdea, type PlatformId } from "@/lib/domain";
import { ideaToText } from "@/lib/format";
import { Icon } from "../icons";
import { CopyButton, Segmented } from "../interactive";
import { Badge, Button, Card, EmptyState, EngineNotice, Field } from "../primitives";
import { buttonClass, inputClass } from "../styles";
import { useToast } from "../toast";

type Result = { idea: GeneratedIdea; saved: boolean; saving: boolean };
type Response = { engine: "ai" | "local"; warning?: string; data: GeneratedIdea[] };

export default function IdeasGenerator() {
  const { toast } = useToast();
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [theme, setTheme] = useState("");
  const [platform, setPlatform] = useState<PlatformId>("tiktok");
  const [count, setCount] = useState(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [meta, setMeta] = useState<{ engine: "ai" | "local"; warning?: string; platform: PlatformId; category: string } | null>(null);

  async function generate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api<Response>("/api/generate/ideas", "POST", { category, theme, platform, count });
      setResults(res.data.map((idea) => ({ idea, saved: false, saving: false })));
      setMeta({ engine: res.engine, warning: res.warning, platform, category });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const patch = (i: number, p: Partial<Result>) =>
    setResults((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...p } : r)));

  async function save(i: number) {
    if (!meta) return;
    const { idea } = results[i];
    patch(i, { saving: true });
    try {
      await api("/api/creations", "POST", {
        type: "idea",
        title: idea.title,
        platform: meta.platform,
        category: meta.category,
        content: { hook: idea.hook, description: idea.description, format: idea.format },
      });
      patch(i, { saved: true, saving: false });
      toast("Idée sauvegardée dans la bibliothèque.");
    } catch (err) {
      patch(i, { saving: false });
      toast(errorMessage(err), "error");
    }
  }

  return (
    <div className="space-y-8">
      <Card className="p-5 sm:p-6">
        <form onSubmit={generate} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Catégorie">
              <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Thème">
              <input
                className={inputClass}
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="ex. la productivité, les recettes healthy…"
                maxLength={200}
                required
                minLength={2}
              />
            </Field>
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-zinc-300">Plateforme</span>
            <Segmented label="Plateforme" options={PLATFORMS} value={platform} onChange={setPlatform} />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Field label={`Nombre d'idées : ${count}`} className="sm:w-64">
              <input
                type="range"
                min={3}
                max={10}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </Field>
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              <Icon name="sparkles" className="size-4" />
              {results.length ? "Régénérer" : "Générer des idées"}
            </Button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
              {error}
            </p>
          )}
        </form>
      </Card>

      {meta && <EngineNotice engine={meta.engine} warning={meta.warning} />}

      {results.length === 0 && !loading ? (
        <EmptyState title="Aucune idée pour l'instant" description="Renseigne un thème puis lance la génération pour obtenir plusieurs angles de vidéos." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map(({ idea, saved, saving }, i) => (
            <Card key={`${idea.title}-${i}`} className="flex animate-fade-up flex-col p-5" >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {idea.format && <Badge>{idea.format}</Badge>}
              </div>
              <h3 className="text-lg leading-snug font-semibold text-white">{idea.title}</h3>
              {idea.hook && <p className="mt-2 text-sm text-violet-200 italic">« {idea.hook} »</p>}
              <p className="mt-2 flex-1 text-sm text-zinc-400">{idea.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" variant={saved ? "secondary" : "primary"} loading={saving} disabled={saved} onClick={() => save(i)}>
                  <Icon name={saved ? "check" : "bookmark"} className="size-4" />
                  {saved ? "Sauvegardée" : "Sauvegarder"}
                </Button>
                <CopyButton getText={() => ideaToText(idea.title, idea)} />
                <Link
                  href={`/scripts?topic=${encodeURIComponent(idea.title)}&platform=${meta?.platform ?? platform}`}
                  className={buttonClass("ghost", "sm")}
                >
                  Écrire le script <Icon name="arrow" className="size-4" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
