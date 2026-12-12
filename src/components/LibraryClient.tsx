"use client";

import { useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/dates";
import {
  CREATION_TYPES,
  PLATFORMS,
  type CreationContent,
  type CreationDTO,
  type CreationType,
  type IdeaContent,
  type PlatformId,
  type ScriptContent,
  type TitlePackContent,
} from "@/lib/domain";
import { creationToText } from "@/lib/format";
import { IdeaEditor, ScriptEditor, TitlePackEditor } from "./ContentEditors";
import { Icon } from "./icons";
import { ConfirmDialog, CopyButton, Modal } from "./interactive";
import PostModal from "./PostModal";
import { Button, Card, EmptyState, Field, PageHeader, PlatformBadge, TypeBadge } from "./primitives";
import { buttonClass, cn, inputClass } from "./styles";
import { useToast } from "./toast";
import Link from "next/link";

type Sort = "recent" | "oldest" | "title";

function snippet(c: CreationDTO): string {
  if (c.type === "title") return (c.content as TitlePackContent).titles.slice(0, 3).join(" · ");
  if (c.type === "script") return (c.content as ScriptContent).hook;
  const idea = c.content as IdeaContent;
  return idea.hook || idea.description;
}

function EditModal({
  item,
  onClose,
  onSaved,
}: {
  item: CreationDTO;
  onClose: () => void;
  onSaved: (c: CreationDTO) => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState(item.title);
  const [platform, setPlatform] = useState<PlatformId>(item.platform);
  const [content, setContent] = useState<CreationContent>(item.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await api<{ creation: CreationDTO }>(`/api/creations/${item.id}`, "PATCH", { title, platform, content });
      toast("Modifications enregistrées.");
      onSaved(res.creation);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="Modifier la création" wide>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
          <Field label="Titre">
            <input className={inputClass} value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Plateforme">
            <select className={inputClass} value={platform} onChange={(e) => setPlatform(e.target.value as PlatformId)}>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {item.type === "idea" && <IdeaEditor value={content as IdeaContent} onChange={setContent} />}
        {item.type === "script" && <ScriptEditor value={content as ScriptContent} onChange={setContent} />}
        {item.type === "title" && <TitlePackEditor value={content as TitlePackContent} platform={platform} onChange={setContent} />}
        {error && (
          <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4">
          <CopyButton size="md" label="Copier" getText={() => creationToText(item.type, title, content)} />
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Annuler
            </Button>
            <Button variant="primary" loading={saving} onClick={save}>
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function LibraryClient({
  initial,
  initialType,
  initialQuery,
}: {
  initial: CreationDTO[];
  initialType: CreationType | "all";
  initialQuery: string;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState(initialQuery);
  const [type, setType] = useState<CreationType | "all">(initialType);
  const [platform, setPlatform] = useState<PlatformId | "all">("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [editing, setEditing] = useState<CreationDTO | null>(null);
  const [deleting, setDeleting] = useState<CreationDTO | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [scheduling, setScheduling] = useState<CreationDTO | null>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = items.filter((c) => {
      if (type !== "all" && c.type !== type) return false;
      if (platform !== "all" && c.platform !== platform) return false;
      if (!needle) return true;
      return `${c.title}\n${creationToText(c.type, c.title, c.content)}`.toLowerCase().includes(needle);
    });
    return list.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title, "fr");
      const d = a.createdAt.localeCompare(b.createdAt);
      return sort === "recent" ? -d : d;
    });
  }, [items, q, type, platform, sort]);

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api(`/api/creations/${deleting.id}`, "DELETE");
      setItems((prev) => prev.filter((c) => c.id !== deleting.id));
      toast("Création supprimée.");
      setDeleting(null);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setDeleteBusy(false);
    }
  }

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: items.length };
    for (const c of items) m[c.type] = (m[c.type] ?? 0) + 1;
    return m;
  }, [items]);

  return (
    <>
      <PageHeader
        title="Bibliothèque"
        description={`${items.length} création${items.length > 1 ? "s" : ""} sauvegardée${items.length > 1 ? "s" : ""}. Recherche, modifie, copie ou planifie.`}
      />

      <Card className="mb-6 space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            className={cn(inputClass, "pl-10")}
            placeholder="Rechercher dans les titres et contenus…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Rechercher"
          />
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {[{ id: "all", label: "Tout" }, ...CREATION_TYPES].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id as CreationType | "all")}
                aria-pressed={type === t.id}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-medium ring-1 transition",
                  type === t.id
                    ? "bg-violet-500/20 text-violet-200 ring-violet-400/50"
                    : "bg-white/[0.03] text-zinc-400 ring-white/10 hover:bg-white/[0.07]",
                )}
              >
                {t.label} <span className="text-zinc-500">{counts[t.id] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 lg:w-96">
            <select className={inputClass} value={platform} onChange={(e) => setPlatform(e.target.value as PlatformId | "all")} aria-label="Plateforme">
              <option value="all">Toutes plateformes</option>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <select className={inputClass} value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Tri">
              <option value="recent">Plus récentes</option>
              <option value="oldest">Plus anciennes</option>
              <option value="title">Titre (A→Z)</option>
            </select>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        items.length === 0 ? (
          <EmptyState
            title="Ta bibliothèque est vide"
            description="Génère une idée, un script ou un pack de titres, puis sauvegarde-le pour le retrouver ici."
            action={
              <Link href="/ideas" className={buttonClass("primary")}>
                Générer une idée
              </Link>
            }
          />
        ) : (
          <EmptyState title="Aucun résultat" description="Essaie d'autres mots-clés ou retire des filtres." />
        )
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((c) => (
            <Card key={c.id} className="flex animate-fade-up flex-col p-5 transition hover:bg-white/[0.05]">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <TypeBadge id={c.type} />
                <PlatformBadge id={c.platform} />
                <span className="ml-auto text-xs text-zinc-500">{formatDate(c.createdAt)}</span>
              </div>
              <h3 className="text-base leading-snug font-semibold text-white">{c.title}</h3>
              <p className="mt-1.5 line-clamp-3 flex-1 text-sm text-zinc-400">{snippet(c)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEditing(c)}>
                  <Icon name="edit" className="size-4" /> Modifier
                </Button>
                <CopyButton getText={() => creationToText(c.type, c.title, c.content)} />
                <Button size="sm" variant="ghost" onClick={() => setScheduling(c)}>
                  <Icon name="calendar" className="size-4" /> Planifier
                </Button>
                <Button size="sm" variant="ghost" className="ml-auto text-red-300 hover:text-red-200" onClick={() => setDeleting(c)} aria-label="Supprimer">
                  <Icon name="trash" className="size-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <EditModal
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setItems((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Supprimer cette création ?"
        message={`« ${deleting?.title ?? ""} » sera supprimée définitivement. Les publications liées du calendrier sont conservées.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />

      {scheduling && (
        <PostModal
          defaults={{ title: scheduling.title, platform: scheduling.platform, status: "preparing", creationId: scheduling.id }}
          onClose={() => setScheduling(null)}
          onSaved={() => {
            setScheduling(null);
            toast("Ajouté au calendrier.");
          }}
        />
      )}
    </>
  );
}
