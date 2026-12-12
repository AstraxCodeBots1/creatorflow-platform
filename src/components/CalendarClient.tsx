"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api-client";
import { formatDayMonth, ymd } from "@/lib/dates";
import { POST_STATUSES, type PostDTO, type PostStatus } from "@/lib/domain";
import { Icon } from "./icons";
import { Segmented } from "./interactive";
import PostModal, { type CreationOption, type PostDefaults } from "./PostModal";
import { Button, Card, EmptyState, PageHeader, PlatformBadge } from "./primitives";
import { STATUS_DOT, STATUS_STYLES, cn, inputClass } from "./styles";
import { useToast } from "./toast";
import { errorMessage } from "@/lib/api-client";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

type ModalState = { post?: PostDTO; defaults?: PostDefaults } | null;

export default function CalendarClient({
  initialPosts,
  creations,
  openNew,
}: {
  initialPosts: PostDTO[];
  creations: CreationOption[];
  openNew: boolean;
}) {
  const { toast } = useToast();
  const [posts, setPosts] = useState(initialPosts);
  const [view, setView] = useState<"month" | "board">("month");
  // La date du jour dépend du navigateur : on l'initialise après le montage (évite l'écart d'hydratation).
  const [today, setToday] = useState("");
  const [cursor, setCursor] = useState<{ y: number; m: number } | null>(null);
  const [selected, setSelected] = useState("");
  const [modal, setModal] = useState<ModalState>(null);

  useEffect(() => {
    const now = new Date();
    setToday(ymd(now));
    setSelected(ymd(now));
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
    if (openNew) setModal({ defaults: { scheduledDate: ymd(now), status: "idea" } });
  }, [openNew]);

  const byDate = useMemo(() => {
    const map = new Map<string, PostDTO[]>();
    for (const p of posts) {
      if (!p.scheduledDate) continue;
      map.set(p.scheduledDate, [...(map.get(p.scheduledDate) ?? []), p]);
    }
    return map;
  }, [posts]);

  const counts = useMemo(() => {
    const c: Record<PostStatus, number> = { idea: 0, preparing: 0, published: 0 };
    for (const p of posts) c[p.status] += 1;
    return c;
  }, [posts]);
  const progress = posts.length ? Math.round((counts.published / posts.length) * 100) : 0;

  const cells = useMemo(() => {
    if (!cursor) return [];
    const offset = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, i) => new Date(cursor.y, cursor.m, 1 - offset + i));
  }, [cursor]);

  const shiftMonth = (delta: number) =>
    setCursor((c) => {
      if (!c) return c;
      const d = new Date(c.y, c.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  function handleSaved(post: PostDTO, isNew: boolean) {
    setPosts((prev) => (isNew ? [post, ...prev] : prev.map((p) => (p.id === post.id ? post : p))));
    if (post.scheduledDate) setSelected(post.scheduledDate);
    setModal(null);
    toast(isNew ? "Publication ajoutée." : "Publication mise à jour.");
  }

  async function changeStatus(post: PostDTO, status: PostStatus) {
    try {
      const res = await api<{ post: PostDTO }>(`/api/posts/${post.id}`, "PATCH", { status });
      setPosts((prev) => prev.map((p) => (p.id === post.id ? res.post : p)));
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  }

  const selectedPosts = byDate.get(selected) ?? [];
  const selectedLabel = selected
    ? new Date(`${selected}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";
  const monthLabel = cursor
    ? new Date(cursor.y, cursor.m, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    : "";

  return (
    <>
      <PageHeader
        title="Calendrier"
        description="Organise tes publications et suis leur avancement, de l'idée à la mise en ligne."
        actions={
          <Button variant="primary" onClick={() => setModal({ defaults: { scheduledDate: selected || null } })}>
            <Icon name="plus" className="size-4" /> Nouvelle publication
          </Button>
        }
      />

      {/* Suivi de progression */}
      <Card className="mb-6 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {POST_STATUSES.map((s) => (
            <div key={s.id} className="flex items-center gap-3">
              <span className={cn("size-2.5 rounded-full", STATUS_DOT[s.id])} />
              <div>
                <p className="text-2xl leading-none font-semibold text-white">{counts[s.id]}</p>
                <p className="mt-1 text-xs text-zinc-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-zinc-500">
            <span>Progression</span>
            <span>{progress}% publiées</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Vue"
          value={view}
          onChange={setView}
          options={[
            { id: "month", label: "Mois" },
            { id: "board", label: "Par statut" },
          ]}
        />
        {view === "month" && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => shiftMonth(-1)} aria-label="Mois précédent">
              <Icon name="left" className="size-4" />
            </Button>
            <span className="min-w-36 text-center text-sm font-medium text-zinc-200 capitalize">{monthLabel}</span>
            <Button size="sm" variant="secondary" onClick={() => shiftMonth(1)} aria-label="Mois suivant">
              <Icon name="right" className="size-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const n = new Date();
                setCursor({ y: n.getFullYear(), m: n.getMonth() });
                setSelected(ymd(n));
              }}
            >
              Aujourd&apos;hui
            </Button>
          </div>
        )}
      </div>

      {view === "month" ? (
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="grid grid-cols-7 border-b border-white/[0.07] text-center text-xs font-medium text-zinc-500">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-2.5">
                  {d}
                </div>
              ))}
            </div>
            {cursor ? (
              <div className="grid grid-cols-7">
                {cells.map((d, i) => {
                  const key = ymd(d);
                  const dayPosts = byDate.get(key) ?? [];
                  const inMonth = d.getMonth() === cursor.m;
                  const isToday = key === today;
                  const isSelected = key === selected;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelected(key)}
                      aria-label={`${d.getDate()} ${dayPosts.length ? `, ${dayPosts.length} publication(s)` : ""}`}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex min-h-14 flex-col items-stretch gap-1 border-r border-b border-white/[0.05] p-1.5 text-left transition hover:bg-white/[0.05] sm:min-h-24 sm:p-2",
                        !inMonth && "opacity-35",
                        isSelected && "bg-violet-500/10 ring-1 ring-violet-400/50 ring-inset",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-6 place-items-center self-start rounded-full text-xs font-medium",
                          isToday ? "bg-violet-500 text-white" : "text-zinc-300",
                        )}
                      >
                        {d.getDate()}
                      </span>
                      {/* Mobile : points ; ≥ sm : puces avec titre */}
                      <span className="flex flex-wrap gap-1 sm:hidden">
                        {dayPosts.slice(0, 4).map((p) => (
                          <span key={p.id} className={cn("size-1.5 rounded-full", STATUS_DOT[p.status])} />
                        ))}
                      </span>
                      <span className="hidden flex-col gap-1 sm:flex">
                        {dayPosts.slice(0, 2).map((p) => (
                          <span key={p.id} className="flex items-center gap-1.5 truncate rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-zinc-200">
                            <span className={cn("size-1.5 shrink-0 rounded-full", STATUS_DOT[p.status])} />
                            <span className="truncate">{p.title}</span>
                          </span>
                        ))}
                        {dayPosts.length > 2 && <span className="px-1 text-[11px] text-zinc-500">+{dayPosts.length - 2}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-96 animate-pulse bg-white/[0.02]" />
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white capitalize">{selectedLabel || "Jour sélectionné"}</h2>
              <Button size="sm" variant="secondary" onClick={() => setModal({ defaults: { scheduledDate: selected || null } })}>
                <Icon name="plus" className="size-4" /> Ajouter
              </Button>
            </div>
            {selectedPosts.length === 0 ? (
              <p className="text-sm text-zinc-500">Aucune publication ce jour-là.</p>
            ) : (
              <ul className="space-y-2">
                {selectedPosts.map((p) => (
                  <PostRow key={p.id} post={p} onOpen={() => setModal({ post: p })} onStatus={(s) => changeStatus(p, s)} />
                ))}
              </ul>
            )}
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {POST_STATUSES.map((s) => {
            const list = posts
              .filter((p) => p.status === s.id)
              .sort((a, b) => (a.scheduledDate ?? "9999").localeCompare(b.scheduledDate ?? "9999"));
            return (
              <div key={s.id} className="rounded-2xl bg-white/[0.02] p-3 ring-1 ring-white/[0.06]">
                <div className="mb-3 flex items-center gap-2 px-2 pt-1">
                  <span className={cn("size-2.5 rounded-full", STATUS_DOT[s.id])} />
                  <h2 className="text-sm font-semibold text-zinc-200">{s.label}</h2>
                  <span className="ml-auto text-xs text-zinc-500">{list.length}</span>
                </div>
                {list.length === 0 ? (
                  <p className="px-2 pb-3 text-sm text-zinc-600">Rien ici pour l&apos;instant.</p>
                ) : (
                  <ul className="space-y-2">
                    {list.map((p) => (
                      <PostRow key={p.id} post={p} showDate onOpen={() => setModal({ post: p })} onStatus={(st) => changeStatus(p, st)} />
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {posts.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="Aucune publication planifiée"
            description="Ajoute ta première publication pour commencer à organiser ton calendrier."
            action={
              <Button variant="primary" onClick={() => setModal({ defaults: { scheduledDate: selected || null } })}>
                Nouvelle publication
              </Button>
            }
          />
        </div>
      )}

      {modal && (
        <PostModal
          key={modal.post?.id ?? "new"}
          post={modal.post}
          defaults={modal.defaults}
          creations={creations}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          onDeleted={(id) => {
            setPosts((prev) => prev.filter((p) => p.id !== id));
            setModal(null);
            toast("Publication supprimée.");
          }}
        />
      )}
    </>
  );
}

function PostRow({
  post,
  showDate,
  onOpen,
  onStatus,
}: {
  post: PostDTO;
  showDate?: boolean;
  onOpen: () => void;
  onStatus: (s: PostStatus) => void;
}) {
  return (
    <li className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/[0.07] transition hover:bg-white/[0.07]">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <p className="text-sm font-medium text-white">{post.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <PlatformBadge id={post.platform} />
          {showDate && (
            <span className="text-xs text-zinc-500">{post.scheduledDate ? formatDayMonth(post.scheduledDate) : "Sans date"}</span>
          )}
        </div>
      </button>
      <select
        value={post.status}
        onChange={(e) => onStatus(e.target.value as PostStatus)}
        aria-label={`Statut de ${post.title}`}
        className={cn(inputClass, "mt-3 py-1.5 text-xs ring-1 sm:text-xs", STATUS_STYLES[post.status])}
      >
        {POST_STATUSES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
    </li>
  );
}
