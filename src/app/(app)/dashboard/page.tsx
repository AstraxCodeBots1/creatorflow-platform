import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, count, desc, eq, gte, ne } from "drizzle-orm";
import { db } from "@/db";
import { creations, posts } from "@/db/schema";
import { Icon, type IconName } from "@/components/icons";
import { Card, PageHeader, PlatformBadge, StatusBadge } from "@/components/primitives";
import { buttonClass } from "@/components/styles";
import { requireUser } from "@/lib/auth";
import { formatDate, formatDayMonth } from "@/lib/dates";
import { scriptToText } from "@/lib/format";
import type { ScriptContent } from "@/lib/domain";

export const metadata: Metadata = { title: "Tableau de bord" };
export const dynamic = "force-dynamic";

const TOOLS: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/ideas", icon: "idea", title: "Idées", text: "Trouver des angles de vidéos" },
  { href: "/scripts", icon: "script", title: "Script", text: "Écrire un script par scènes" },
  { href: "/titles", icon: "title", title: "Titres & hashtags", text: "Optimiser la publication" },
  { href: "/calendar", icon: "calendar", title: "Calendrier", text: "Planifier tes vidéos" },
];

const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export default async function DashboardPage() {
  const user = await requireUser();
  const today = new Date().toISOString().slice(0, 10);
  const weekStart = new Date();
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);
  weekStart.setUTCHours(0, 0, 0, 0);

  const [typeRows, statusRows, recentScripts, upcoming, recent] = await Promise.all([
    db.select({ type: creations.type, n: count() }).from(creations).where(eq(creations.userId, user.id)).groupBy(creations.type),
    db.select({ status: posts.status, n: count() }).from(posts).where(eq(posts.userId, user.id)).groupBy(posts.status),
    db
      .select()
      .from(creations)
      .where(and(eq(creations.userId, user.id), eq(creations.type, "script")))
      .orderBy(desc(creations.createdAt))
      .limit(5),
    db
      .select()
      .from(posts)
      .where(and(eq(posts.userId, user.id), ne(posts.status, "published"), gte(posts.scheduledDate, today)))
      .orderBy(asc(posts.scheduledDate))
      .limit(5),
    db.select({ createdAt: creations.createdAt }).from(creations).where(and(eq(creations.userId, user.id), gte(creations.createdAt, weekStart))),
  ]);

  const byType = Object.fromEntries(typeRows.map((r) => [r.type, r.n]));
  const byStatus = Object.fromEntries(statusRows.map((r) => [r.status, r.n]));
  const totalCreations = typeRows.reduce((n, r) => n + r.n, 0);
  const totalPosts = statusRows.reduce((n, r) => n + r.n, 0);

  // Activité des 7 derniers jours
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setUTCDate(weekStart.getUTCDate() + i);
    return { key: d.toISOString().slice(0, 10), label: DAY_LABELS[d.getUTCDay()], n: 0 };
  });
  for (const r of recent) {
    const slot = days.find((d) => d.key === r.createdAt.toISOString().slice(0, 10));
    if (slot) slot.n += 1;
  }
  const maxDay = Math.max(1, ...days.map((d) => d.n));

  const stats = [
    { label: "Créations", value: totalCreations, hint: "dans la bibliothèque" },
    { label: "Scripts", value: byType.script ?? 0, hint: "écrits" },
    { label: "Idées", value: byType.idea ?? 0, hint: "sauvegardées" },
    { label: "Publiées", value: byStatus.published ?? 0, hint: `sur ${totalPosts} planifiée${totalPosts > 1 ? "s" : ""}` },
  ];

  return (
    <>
      <PageHeader
        title={`Bonjour ${user.name.split(" ")[0]} 👋`}
        description="Voici l'état de ta production de contenu."
        actions={
          <Link href="/scripts" className={buttonClass("primary")}>
            <Icon name="plus" className="size-4" /> Nouveau script
          </Link>
        }
      />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 sm:p-5">
            <p className="text-sm text-zinc-400">{s.label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{s.value}</p>
            <p className="mt-1 text-xs text-zinc-500">{s.hint}</p>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-violet-400/30"
          >
            <span className="mb-3 grid size-10 place-items-center rounded-xl bg-violet-500/15 text-violet-300 transition group-hover:bg-violet-500/25">
              <Icon name={t.icon} />
            </span>
            <p className="font-medium text-white">{t.title}</p>
            <p className="mt-0.5 text-sm text-zinc-500">{t.text}</p>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Derniers scripts</h2>
            <Link href="/library?type=script" className="text-sm text-violet-300 hover:text-violet-200">
              Tout voir
            </Link>
          </div>
          {recentScripts.length === 0 ? (
            <p className="py-6 text-sm text-zinc-500">
              Aucun script pour l&apos;instant.{" "}
              <Link href="/scripts" className="text-violet-300 hover:text-violet-200">
                Écris le premier
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {recentScripts.map((s) => (
                <li key={s.id}>
                  <Link href={`/library?type=script&q=${encodeURIComponent(s.title)}`} className="flex items-center gap-3 rounded-lg py-3 transition hover:bg-white/[0.03]">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{s.title}</p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">{(s.content as ScriptContent).hook || scriptToText(s.title, s.content as ScriptContent)}</p>
                    </div>
                    <PlatformBadge id={s.platform} />
                    <span className="hidden text-xs text-zinc-500 sm:block">{formatDate(s.createdAt.toISOString())}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-white">Activité (7 jours)</h2>
            <div className="flex h-28 items-end gap-2">
              {days.map((d) => (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex h-20 w-full items-end">
                    <div
                      className="w-full rounded-md bg-gradient-to-t from-violet-600/60 to-fuchsia-400/80 transition-all duration-700"
                      style={{ height: `${d.n ? Math.max(12, (d.n / maxDay) * 100) : 4}%`, opacity: d.n ? 1 : 0.25 }}
                      title={`${d.n} création(s)`}
                    />
                  </div>
                  <span className="text-[11px] text-zinc-500">{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-white">Prochaines publications</h2>
              <Link href="/calendar" className="text-sm text-violet-300 hover:text-violet-200">
                Calendrier
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-sm text-zinc-500">Rien de planifié prochainement.</p>
            ) : (
              <ul className="space-y-2.5">
                {upcoming.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="w-12 shrink-0 text-sm font-medium text-zinc-300">{p.scheduledDate ? formatDayMonth(p.scheduledDate) : ""}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">{p.title}</span>
                    <StatusBadge id={p.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
