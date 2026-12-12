"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import { Icon, type IconName } from "./icons";
import { buttonClass, cn } from "./styles";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: "dashboard" },
  { href: "/ideas", label: "Idées", icon: "idea" },
  { href: "/scripts", label: "Scripts", icon: "script" },
  { href: "/titles", label: "Titres & hashtags", icon: "title" },
  { href: "/library", label: "Bibliothèque", icon: "library" },
  { href: "/calendar", label: "Calendrier", icon: "calendar" },
];

const QUICK: { href: string; label: string; icon: IconName }[] = [
  { href: "/ideas", label: "Nouvelles idées", icon: "idea" },
  { href: "/scripts", label: "Nouveau script", icon: "script" },
  { href: "/titles", label: "Titres & hashtags", icon: "title" },
  { href: "/calendar?new=1", label: "Nouvelle publication", icon: "calendar" },
];

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
        <Icon name="sparkles" className="size-5" />
      </span>
      <span className="text-lg font-semibold tracking-tight text-white">CreatorFlow</span>
    </Link>
  );
}

function QuickCreate({ align = "right" }: { align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={buttonClass("primary", "md", "w-full")}
      >
        <Icon name="plus" className="size-4" />
        Créer
      </button>
      {open && (
        <div
          role="menu"
          className={cn(
            "absolute z-40 mt-2 w-60 animate-pop overflow-hidden rounded-2xl bg-zinc-900 p-1.5 shadow-2xl ring-1 ring-white/10",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {QUICK.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              role="menuitem"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <Icon name={q.icon} className="size-4 text-violet-300" />
              {q.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppShell({
  user,
  aiEnabled,
  children,
}: {
  user: { name: string; email: string };
  aiEnabled: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setDrawer(false), [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      await api("/api/auth/logout", "POST");
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-1">
        <Logo />
      </div>
      <QuickCreate align="left" />
      <nav className="flex flex-col gap-1" aria-label="Navigation principale">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-white/[0.08] text-white ring-1 ring-white/10"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100",
              )}
            >
              <Icon name={item.icon} className={cn("size-5", active ? "text-violet-300" : "text-zinc-500 group-hover:text-zinc-300")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <div
          className={cn(
            "rounded-xl px-3 py-2.5 text-xs ring-1",
            aiEnabled ? "bg-emerald-400/5 text-emerald-300 ring-emerald-400/20" : "bg-white/[0.03] text-zinc-400 ring-white/10",
          )}
        >
          <span className="font-medium">{aiEnabled ? "IA connectée" : "Moteur local actif"}</span>
          <span className="mt-0.5 block text-zinc-500">
            {aiEnabled ? "Génération par modèle IA." : "Ajoute AI_API_KEY pour activer l'IA."}
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5 ring-1 ring-white/[0.07]">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 text-sm font-semibold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-100">{user.name}</p>
            <p className="truncate text-xs text-zinc-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <Icon name="logout" className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh">
      {/* Barre supérieure mobile / tablette */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#08080d]/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setDrawer(true)}
          aria-label="Ouvrir le menu"
          className="rounded-xl p-2 text-zinc-300 ring-1 ring-white/10 transition hover:bg-white/10"
        >
          <Icon name="menu" />
        </button>
      </div>

      {/* Tiroir mobile */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/70" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-fade-in overflow-y-auto bg-zinc-950 ring-1 ring-white/10">
            {sidebar}
          </aside>
        </div>
      )}

      {/* Barre latérale desktop */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 overflow-y-auto border-r border-white/[0.07] bg-black/20 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl animate-fade-up px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
