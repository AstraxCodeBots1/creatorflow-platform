import type { ButtonHTMLAttributes, ReactNode } from "react";
import {
  PLATFORM_STYLES,
  STATUS_STYLES,
  TYPE_STYLES,
  buttonClass,
  cardClass,
  cn,
  type ButtonSize,
  type ButtonVariant,
} from "./styles";
import { platformLabel, statusLabel, typeLabel } from "@/lib/domain";

// Composants de présentation sans état : utilisables côté serveur et côté client.

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  loading,
  className,
  disabled,
  children,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean }) {
  return (
    <button {...rest} type={type} disabled={disabled || loading} className={buttonClass(variant, size, className)}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(cardClass, className)}>{children}</div>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-zinc-400 sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1",
        className ?? "bg-white/5 text-zinc-300 ring-white/10",
      )}
    >
      {children}
    </span>
  );
}

export const PlatformBadge = ({ id }: { id: string }) => (
  <Badge className={PLATFORM_STYLES[id]}>{platformLabel(id)}</Badge>
);
export const StatusBadge = ({ id }: { id: string }) => <Badge className={STATUS_STYLES[id]}>{statusLabel(id)}</Badge>;
export const TypeBadge = ({ id }: { id: string }) => <Badge className={TYPE_STYLES[id]}>{typeLabel(id)}</Badge>;

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-zinc-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
      <p className="text-base font-medium text-zinc-200">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function EngineNotice({ engine, warning }: { engine: "ai" | "local"; warning?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl px-4 py-2.5 text-sm ring-1",
        engine === "ai"
          ? "bg-emerald-400/5 text-emerald-300 ring-emerald-400/20"
          : "bg-amber-400/5 text-amber-200 ring-amber-400/20",
      )}
    >
      {engine === "ai"
        ? "Généré par l'IA."
        : (warning ??
          "Généré par le moteur local (modèles prédéfinis). Configure AI_API_KEY pour obtenir des résultats plus créatifs.")}
    </div>
  );
}
