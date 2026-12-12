"use client";

import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { PLATFORMS, TONES, type CreationDTO, type PlatformId, type TitlePackContent } from "@/lib/domain";
import { titlePackToText } from "@/lib/format";
import { Icon } from "../icons";
import { CopyButton, Segmented } from "../interactive";
import { TitlePackEditor } from "../ContentEditors";
import { Button, Card, EngineNotice, Field } from "../primitives";
import { inputClass } from "../styles";
import { useToast } from "../toast";

type Response = { engine: "ai" | "local"; warning?: string; data: TitlePackContent };

export default function TitlesGenerator({
  initialTopic = "",
  initialPlatform = "tiktok",
}: {
  initialTopic?: string;
  initialPlatform?: PlatformId;
}) {
  const { toast } = useToast();
  const [topic, setTopic] = useState(initialTopic);
  const [platform, setPlatform] = useState<PlatformId>(initialPlatform);
  const [tone, setTone] = useState<string>(TONES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pack, setPack] = useState<TitlePackContent | null>(null);
  const [meta, setMeta] = useState<{ engine: "ai" | "local"; warning?: string; topic: string; platform: PlatformId } | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  async function generate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api<Response>("/api/generate/titles", "POST", { topic, platform, tone });
      setPack(res.data);
      setMeta({ engine: res.engine, warning: res.warning, topic, platform });
      setSavedId(null);
      setDirty(false);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!pack || !meta) return;
    setSaving(true);
    try {
      if (savedId) {
        await api(`/api/creations/${savedId}`, "PATCH", { content: pack });
        toast("Pack mis à jour.");
      } else {
        const res = await api<{ creation: CreationDTO }>("/api/creations", "POST", {
          type: "title",
          title: pack.titles[0] || meta.topic,
          platform: meta.platform,
          content: pack,
        });
        setSavedId(res.creation.id);
        toast("Pack sauvegardé dans la bibliothèque.");
      }
      setDirty(false);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="p-5 sm:p-6">
        <form onSubmit={generate} className="space-y-5">
          <Field label="Sujet de la vidéo">
            <input
              className={inputClass}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="ex. mes astuces pour mieux dormir"
              maxLength={200}
              minLength={2}
              required
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-zinc-300">Plateforme</span>
              <Segmented label="Plateforme" options={PLATFORMS} value={platform} onChange={setPlatform} />
            </div>
            <Field label="Ton">
              <select className={inputClass} value={tone} onChange={(e) => setTone(e.target.value)}>
                {TONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              <Icon name="sparkles" className="size-4" />
              {pack ? "Régénérer" : "Générer titres & hashtags"}
            </Button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
              {error}
            </p>
          )}
        </form>
      </Card>

      {pack && meta && (
        <div className="animate-fade-up space-y-4">
          <EngineNotice engine={meta.engine} warning={meta.warning} />
          <Card className="p-5 sm:p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-zinc-500">Adapté à {PLATFORMS.find((p) => p.id === meta.platform)?.label}. Tout est modifiable.</p>
              <div className="flex flex-wrap gap-2">
                <CopyButton size="md" label="Tout copier" getText={() => titlePackToText(pack)} />
                <Button variant="primary" loading={saving} disabled={!!savedId && !dirty} onClick={save}>
                  <Icon name={savedId && !dirty ? "check" : "bookmark"} className="size-4" />
                  {savedId ? (dirty ? "Mettre à jour" : "Sauvegardé") : "Sauvegarder"}
                </Button>
              </div>
            </div>
            <TitlePackEditor
              key={version}
              value={pack}
              platform={meta.platform}
              onChange={(v) => {
                setPack(v);
                setDirty(true);
              }}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
