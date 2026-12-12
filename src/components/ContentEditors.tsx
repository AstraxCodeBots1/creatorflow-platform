"use client";

import { useState, type ReactNode } from "react";
import {
  CAPTION_LIMITS,
  type IdeaContent,
  type PlatformId,
  type ScriptContent,
  type ScriptScene,
  type TitlePackContent,
} from "@/lib/domain";
import { Icon } from "./icons";
import { CopyButton } from "./interactive";
import { Button, Field } from "./primitives";
import { cn, inputClass } from "./styles";

const textareaClass = `${inputClass} resize-y leading-relaxed`;

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

// ---- Idée ---------------------------------------------------------------

export function IdeaEditor({ value, onChange }: { value: IdeaContent; onChange: (v: IdeaContent) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Format">
        <input className={inputClass} value={value.format} maxLength={80} onChange={(e) => onChange({ ...value, format: e.target.value })} />
      </Field>
      <Field label="Accroche">
        <textarea className={textareaClass} rows={2} maxLength={300} value={value.hook} onChange={(e) => onChange({ ...value, hook: e.target.value })} />
      </Field>
      <Field label="Description">
        <textarea className={textareaClass} rows={4} maxLength={1000} value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })} />
      </Field>
    </div>
  );
}

// ---- Script -------------------------------------------------------------

export function ScriptEditor({ value, onChange }: { value: ScriptContent; onChange: (v: ScriptContent) => void }) {
  const setScene = (i: number, patch: Partial<ScriptScene>) =>
    onChange({ ...value, scenes: value.scenes.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) });
  const total = value.scenes.reduce((n, s) => n + (Number(s.seconds) || 0), 0);

  return (
    <div className="space-y-6">
      <Section title="Accroche">
        <textarea className={textareaClass} rows={2} maxLength={500} value={value.hook} onChange={(e) => onChange({ ...value, hook: e.target.value })} />
      </Section>

      <Section title={`Scènes · ${total}s`}>
        <div className="space-y-3">
          {value.scenes.map((s, i) => (
            <div key={i} className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08]">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-xs font-semibold text-violet-200">
                  {i + 1}
                </span>
                <input
                  aria-label={`Titre de la scène ${i + 1}`}
                  className={cn(inputClass, "min-w-0 flex-1 font-medium")}
                  value={s.title}
                  maxLength={100}
                  onChange={(e) => setScene(i, { title: e.target.value })}
                />
                <div className="flex shrink-0 items-center gap-1">
                  <input
                    aria-label={`Durée de la scène ${i + 1} en secondes`}
                    type="number"
                    min={1}
                    max={300}
                    className={cn(inputClass, "w-16 px-2 text-center")}
                    value={s.seconds}
                    onChange={(e) => setScene(i, { seconds: Number(e.target.value) })}
                  />
                  <span className="text-xs text-zinc-500">s</span>
                </div>
                {value.scenes.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Supprimer la scène ${i + 1}`}
                    onClick={() => onChange({ ...value, scenes: value.scenes.filter((_, idx) => idx !== i) })}
                    className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Narration">
                  <textarea className={textareaClass} rows={4} maxLength={1500} value={s.narration} onChange={(e) => setScene(i, { narration: e.target.value })} />
                </Field>
                <Field label="Visuel">
                  <textarea className={textareaClass} rows={4} maxLength={800} value={s.visual} onChange={(e) => setScene(i, { visual: e.target.value })} />
                </Field>
              </div>
            </div>
          ))}
        </div>
        {value.scenes.length < 12 && (
          <Button
            size="sm"
            variant="ghost"
            className="mt-3"
            onClick={() =>
              onChange({
                ...value,
                scenes: [...value.scenes, { title: `Scène ${value.scenes.length + 1}`, narration: "", visual: "", seconds: 5 }],
              })
            }
          >
            <Icon name="plus" className="size-4" /> Ajouter une scène
          </Button>
        )}
      </Section>

      <Section title="Conclusion">
        <textarea className={textareaClass} rows={2} maxLength={800} value={value.conclusion} onChange={(e) => onChange({ ...value, conclusion: e.target.value })} />
      </Section>
    </div>
  );
}

// ---- Titres / description / hashtags -------------------------------------

export function TitlePackEditor({
  value,
  onChange,
  platform,
}: {
  value: TitlePackContent;
  onChange: (v: TitlePackContent) => void;
  platform: PlatformId;
}) {
  // Le champ hashtags garde son propre texte pour ne pas reformater pendant la frappe.
  const [tagText, setTagText] = useState(value.hashtags.join(" "));
  const limit = CAPTION_LIMITS[platform];

  return (
    <div className="space-y-6">
      <Section title="Titres">
        <div className="space-y-2">
          {value.titles.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                aria-label={`Titre ${i + 1}`}
                className={cn(inputClass, "min-w-0 flex-1")}
                value={t}
                maxLength={150}
                onChange={(e) => onChange({ ...value, titles: value.titles.map((x, idx) => (idx === i ? e.target.value : x)) })}
              />
              <CopyButton getText={() => t} label="" />
              {value.titles.length > 1 && (
                <button
                  type="button"
                  aria-label={`Supprimer le titre ${i + 1}`}
                  onClick={() => onChange({ ...value, titles: value.titles.filter((_, idx) => idx !== i) })}
                  className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300"
                >
                  <Icon name="trash" className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Description" action={<CopyButton getText={() => value.description} />}>
        <textarea
          className={textareaClass}
          rows={5}
          maxLength={limit}
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
        <p className="mt-1 text-right text-xs text-zinc-500">
          {value.description.length} / {limit} caractères
        </p>
      </Section>

      <Section title="Hashtags" action={<CopyButton getText={() => value.hashtags.join(" ")} />}>
        <input
          className={inputClass}
          value={tagText}
          placeholder="#exemple #hashtag"
          onChange={(e) => {
            setTagText(e.target.value);
            onChange({
              ...value,
              hashtags: e.target.value
                .split(/[\s,]+/)
                .filter(Boolean)
                .map((h) => (h.startsWith("#") ? h : `#${h}`)),
            });
          }}
        />
        <p className="mt-1 text-xs text-zinc-500">Sépare les hashtags par un espace.</p>
      </Section>
    </div>
  );
}
