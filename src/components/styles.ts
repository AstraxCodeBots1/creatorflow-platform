// Classes utilitaires partagées (fichier sans directive client : utilisable côté serveur et client).

export function cn(...c: (string | false | null | undefined)[]): string {
  return c.filter(Boolean).join(" ");
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/20 hover:brightness-110",
  secondary: "bg-white/[0.06] text-zinc-100 ring-1 ring-white/10 hover:bg-white/10",
  ghost: "text-zinc-300 hover:bg-white/[0.06] hover:text-white",
  danger: "bg-red-500/10 text-red-300 ring-1 ring-red-500/25 hover:bg-red-500/20",
};
const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

export function buttonClass(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra?: string): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
    variants[variant],
    sizes[size],
    extra,
  );
}

export const inputClass =
  "w-full rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-base text-zinc-100 ring-1 ring-white/10 transition placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-400/70 sm:text-sm [&>option]:bg-zinc-900";

export const cardClass = "rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.08] backdrop-blur";

export const PLATFORM_STYLES: Record<string, string> = {
  tiktok: "bg-cyan-400/10 text-cyan-300 ring-cyan-400/20",
  shorts: "bg-red-400/10 text-red-300 ring-red-400/20",
  reels: "bg-pink-400/10 text-pink-300 ring-pink-400/20",
};

export const STATUS_STYLES: Record<string, string> = {
  idea: "bg-amber-400/10 text-amber-300 ring-amber-400/25",
  preparing: "bg-sky-400/10 text-sky-300 ring-sky-400/25",
  published: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25",
};

export const STATUS_DOT: Record<string, string> = {
  idea: "bg-amber-400",
  preparing: "bg-sky-400",
  published: "bg-emerald-400",
};

export const TYPE_STYLES: Record<string, string> = {
  idea: "bg-amber-400/10 text-amber-300 ring-amber-400/20",
  script: "bg-violet-400/10 text-violet-300 ring-violet-400/20",
  title: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20",
};
