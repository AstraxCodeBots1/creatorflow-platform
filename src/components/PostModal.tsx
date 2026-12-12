"use client";

import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { PLATFORMS, POST_STATUSES, type PlatformId, type PostDTO, type PostStatus, typeLabel } from "@/lib/domain";
import { ConfirmDialog, Modal } from "./interactive";
import { Button, Field } from "./primitives";
import { inputClass } from "./styles";

export type CreationOption = { id: string; title: string; type: string };

export type PostDefaults = {
  title?: string;
  platform?: PlatformId;
  status?: PostStatus;
  scheduledDate?: string | null;
  creationId?: string | null;
};

/**
 * Formulaire de création / édition d'une publication.
 * À monter uniquement quand il est affiché (l'état est initialisé depuis les props).
 */
export default function PostModal({
  post,
  defaults,
  creations,
  onClose,
  onSaved,
  onDeleted,
}: {
  post?: PostDTO | null;
  defaults?: PostDefaults;
  creations?: CreationOption[];
  onClose: () => void;
  onSaved: (post: PostDTO, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}) {
  const init = post ?? defaults ?? {};
  const [title, setTitle] = useState(init.title ?? "");
  const [platform, setPlatform] = useState<PlatformId>(init.platform ?? "tiktok");
  const [status, setStatus] = useState<PostStatus>(init.status ?? "idea");
  const [date, setDate] = useState(init.scheduledDate ?? "");
  const [notes, setNotes] = useState(post?.notes ?? "");
  const [creationId, setCreationId] = useState(init.creationId ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const body = { title, platform, status, scheduledDate: date || null, notes, creationId: creationId || null };
    try {
      const res = post
        ? await api<{ post: PostDTO }>(`/api/posts/${post.id}`, "PATCH", body)
        : await api<{ post: PostDTO }>("/api/posts", "POST", body);
      onSaved(res.post, !post);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  async function remove() {
    if (!post) return;
    setDeleting(true);
    try {
      await api(`/api/posts/${post.id}`, "DELETE");
      onDeleted?.(post.id);
    } catch (err) {
      setError(errorMessage(err));
      setConfirmDelete(false);
      setDeleting(false);
    }
  }

  return (
    <>
      <Modal open onClose={onClose} title={post ? "Modifier la publication" : "Nouvelle publication"}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Titre">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required autoFocus />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Plateforme">
              <select className={inputClass} value={platform} onChange={(e) => setPlatform(e.target.value as PlatformId)}>
                {PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Statut">
              <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as PostStatus)}>
                {POST_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Date de publication" hint="Laisse vide si la date n'est pas encore fixée.">
            <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          {creations && creations.length > 0 && (
            <Field label="Contenu lié (bibliothèque)">
              <select className={inputClass} value={creationId} onChange={(e) => setCreationId(e.target.value)}>
                <option value="">Aucun</option>
                {creations.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{typeLabel(c.type)}] {c.title}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Notes">
            <textarea className={`${inputClass} resize-y`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
          </Field>
          {error && (
            <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 pt-2">
            {post ? (
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Supprimer
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={onClose}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {post ? "Enregistrer" : "Ajouter"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer la publication ?"
        message="Cette action est définitive. Le contenu lié dans la bibliothèque n'est pas supprimé."
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
}
