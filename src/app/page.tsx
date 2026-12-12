import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { buttonClass } from "@/components/styles";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: "idea", title: "Idées en un clic", text: "Choisis une catégorie et un thème : obtiens plusieurs angles de vidéos prêts à tourner." },
  { icon: "script", title: "Scripts par scènes", text: "Accroche, narration, suggestions de visuels et conclusion, modifiables et copiables." },
  { icon: "title", title: "Titres & hashtags", text: "Titres, description et hashtags adaptés à TikTok, YouTube Shorts ou Instagram Reels." },
  { icon: "calendar", title: "Calendrier éditorial", text: "Organise tes publications : idée, en préparation, publiée." },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="flex items-center justify-between py-6">
        <span className="flex items-center gap-2.5 text-lg font-semibold text-white">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
            <Icon name="sparkles" className="size-5" />
          </span>
          CreatorFlow
        </span>
        <nav className="flex items-center gap-2">
          {user ? (
            <Link href="/dashboard" className={buttonClass("primary")}>
              Ouvrir l&apos;app
            </Link>
          ) : (
            <>
              <Link href="/login" className={buttonClass("ghost")}>
                Connexion
              </Link>
              <Link href="/register" className={buttonClass("primary")}>
                Commencer
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="animate-fade-up py-16 text-center sm:py-24">
        <p className="mx-auto mb-5 w-fit rounded-full bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300 ring-1 ring-violet-400/25">
          TikTok · YouTube Shorts · Instagram Reels
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          De l&apos;idée à la publication,{" "}
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">sans page blanche.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-zinc-400 sm:text-lg">
          CreatorFlow t&apos;aide à trouver des idées, écrire tes scripts, soigner tes titres et planifier tes vidéos courtes au même endroit.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={user ? "/dashboard" : "/register"} className={buttonClass("primary", "lg")}>
            {user ? "Ouvrir mon tableau de bord" : "Créer mon compte gratuit"}
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 pb-20 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/[0.08] transition hover:bg-white/[0.05]">
            <span className="mb-4 grid size-10 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
              <Icon name={f.icon} />
            </span>
            <h2 className="text-lg font-semibold text-white">{f.title}</h2>
            <p className="mt-1.5 text-sm text-zinc-400">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
