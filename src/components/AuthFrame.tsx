import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";

export default function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
            <Icon name="sparkles" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-white">CreatorFlow</span>
        </Link>
        <div className="rounded-3xl bg-white/[0.03] p-6 ring-1 ring-white/10 backdrop-blur sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="mt-1.5 mb-6 text-sm text-zinc-400">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
