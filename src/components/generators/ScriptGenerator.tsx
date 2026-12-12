"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { DURATIONS, PLATFORMS, TONES, type CreationDTO, type PlatformId, type ScriptContent } from "@/lib/domain";
import { scriptToText } from "@/lib/format";
import { Icon } from "../icons";
import { CopyButton, Segmented } from "../interactive";
import { ScriptEditor } from "../ContentEditors";
import { Button, Card, EngineNotice, Field } from "../primitives";
import { buttonClass, inputClass } from "../styles";
import { useToast } from "../toast";

type Response = { engine: "ai" | "local"; warning?: string; data: ScriptContent };

export default function ScriptGenerator({
  initialTopic = "",
  initialPlatform = "tiktok",
}: {
  initialTopic?: string;
  initialPlatform?: PlatformId;
}) {
  const { toast } = useToast();
  const [topic, setTopic] = useState(initialTopic);
  const [platform, setPlatform] = useState<PlatformId>(initialPlatform);
  const [duration, setDuration] = useState<number>(30);
  const [tone, setTone] = useState<string>(TONES[1]);
  const [audience, setAudience] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [script, setScript] = useState<ScriptContent | null>(null);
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
      const res = await api<Response>("/api/generate/scripts", "POST", { topic, platform, duration, tone, audience });
      setScript(res.data);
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
    if (!script || !meta) return;
    setSaving(true);
    try {
      if (savedId) {
        await api(`/api/creations/${savedId}`, "PATCH", { content: script });
        toast("Script mis à jour.");
      } else {
        const res = await api<{ creation: CreationDTO }>("/api/creations", "POST", {
          type: "script",
          title: meta.topic,
          platform: meta.platform,
          content: script,
        });
        setSavedId(res.creation.id);
        toast("Script sauvegardé dans la bibliothèque.");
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
              placeholder="ex. organiser sa semaine en 10 minutes"
              maxLength={200}
              minLength={2}
              required
            />
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-zinc-300">Plateforme</span>
            <Segmented label="Plateforme" options={PLATFORMS} value={platform} onChange={setPlatform} />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Durée">
              <select className={inputClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} secondes
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ton">
              <select className={inputClass} value={tone} onChange={(e) => setTone(e.target.value)}>
                {TONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Public cible (optionnel)">
              <input
                className={inputClass}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="ex. les étudiants"
                maxLength={100}
              />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              <Icon name="sparkles" className="size-4" />
              {script ? "Régénérer le script" : "Générer le script"}
            </Button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
              {error}
            </p>
          )}
        </form>
      </Card>

      {script && meta && (
        <div className="animate-fade-up space-y-4">
          <EngineNotice engine={meta.engine} warning={meta.warning} />
          <Card className="p-5 sm:p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">{meta.topic}</h2>
                <p className="text-sm text-zinc-500">Modifie librement le texte avant de copier ou sauvegarder.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton size="md" label="Copier le script" getText={() => scriptToText(meta.topic, script)} />
                <Button variant="primary" loading={saving} disabled={!!savedId && !dirty} onClick={save}>
                  <Icon name={savedId && !dirty ? "check" : "bookmark"} className="size-4" />
                  {savedId ? (dirty ? "Mettre à jour" : "Sauvegardé") : "Sauvegarder"}
                </Button>
              </div>
            </div>
            <ScriptEditor
              key={version}
              value={script}
              onChange={(v) => {
                setScript(v);
                setDirty(true);
              }}
            />
          </Card>
          <div className="flex justify-end">
            <Link href={`/titles?topic=${encodeURIComponent(meta.topic)}&platform=${meta.platform}`} className={buttonClass("secondary")}>
              Générer les titres & hashtags <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
