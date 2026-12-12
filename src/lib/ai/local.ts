import type { GeneratedIdea, PlatformId, ScriptContent, ScriptScene, TitlePackContent } from "@/lib/domain";
import { normalizeHashtag } from "@/lib/content";
import type { IdeasInput, ScriptInput, TitlesInput } from "./types";

// Moteur local : génération par modèles (templates) quand aucune clé IA n'est configurée,
// ou en secours si le fournisseur IA échoue. Qualité volontairement basique.

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: readonly T[]): T[] => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const PLATFORM_TIP: Record<PlatformId, string> = {
  tiktok: "Rythme rapide, sous-titres à l'écran et un son tendance en fond.",
  shorts: "Termine sur une boucle (la fin renvoie au début) pour encourager le replay.",
  reels: "Soigne l'esthétique, garde un texte lisible et incite à enregistrer et partager.",
};

// ---- Idées ---------------------------------------------------------------

export function localIdeas(i: IdeasInput): GeneratedIdea[] {
  const t = i.theme;
  const templates: GeneratedIdea[] = [
    {
      format: "Liste",
      title: `3 erreurs à éviter absolument : ${t}`,
      hook: `Si tu fais ça, tu perds ton temps. Voici les 3 erreurs que je vois partout.`,
      description: `Présente 3 erreurs courantes, avec pour chacune une correction en une phrase. Termine par un conseil bonus.`,
    },
    {
      format: "Mythe vs réalité",
      title: `Mythe ou réalité : ce qu'on te raconte sur ${t}`,
      hook: `On t'a menti, et je vais te le prouver en 30 secondes.`,
      description: `Enchaîne 3 idées reçues avec un « faux » ou « vrai » à l'écran, puis une courte explication pour chacune.`,
    },
    {
      format: "Tutoriel express",
      title: `${cap(t)} : la méthode simple en 30 secondes`,
      hook: `Voici exactement comment je m'y prends, étape par étape, sans jargon.`,
      description: `Montre 3 étapes numérotées avec une démonstration à l'écran. Résume le tout dans le dernier plan.`,
    },
    {
      format: "Défi 7 jours",
      title: `J'ai testé ${t} pendant 7 jours : voici le résultat`,
      hook: `Pendant 7 jours, j'ai tout noté. Le résultat m'a surpris.`,
      description: `Raconte le test jour après jour en accéléré, puis dévoile le bilan chiffré ou ressenti à la fin.`,
    },
    {
      format: "POV",
      title: `POV : tu découvres enfin la vérité sur ${t}`,
      hook: `POV : tu viens de comprendre ce que personne ne te disait.`,
      description: `Mets-toi en scène dans une situation du quotidien avec texte à l'écran, puis révèle l'astuce en chute.`,
    },
    {
      format: "Avant / Après",
      title: `Avant / après : ce que ${t} a changé pour moi`,
      hook: `Regarde bien la différence entre ces deux situations.`,
      description: `Montre la situation de départ, le point de bascule, puis le résultat. Garde un montage net avec transition.`,
    },
    {
      format: "Storytelling",
      title: `Mon pire échec avec ${t} (et ce que j'en ai appris)`,
      hook: `Je pensais bien faire. J'avais tout faux.`,
      description: `Raconte une vraie anecdote en 3 temps : la situation, l'erreur, la leçon. Finis par un conseil actionnable.`,
    },
    {
      format: "Débutant",
      title: `${cap(t)} pour les débutants : par où commencer`,
      hook: `Si tu pars de zéro, ne fais surtout pas ça en premier.`,
      description: `Donne l'ordre des priorités en 3 points, avec ce qu'il faut ignorer au début.`,
    },
    {
      format: "Réaction",
      title: `Je réagis aux conseils les plus populaires sur ${t}`,
      hook: `Certains de ces conseils sont bons. D'autres sont franchement dangereux.`,
      description: `Affiche des conseils connus à l'écran, note-les (utile / à éviter) et justifie chaque avis en une phrase.`,
    },
    {
      format: "Questions / réponses",
      title: `Je réponds à vos questions les plus fréquentes sur ${t}`,
      hook: `Vous me posez toujours la même question. Voici enfin la réponse.`,
      description: `Reprends 3 questions de commentaires, réponds en 10 secondes chacune, avec un appel à poser les suivantes.`,
    },
    {
      format: "Comparatif",
      title: `Version économique vs version premium : ${t}`,
      hook: `Est-ce que ça vaut vraiment la différence de prix ? Je les ai comparés.`,
      description: `Compare les deux options sur 3 critères avec un verdict clair à la fin.`,
    },
    {
      format: "Routine",
      title: `Ma routine pour ${t} (celle que personne ne montre)`,
      hook: `Voici ma vraie routine, sans filtre ni mise en scène.`,
      description: `Déroule la routine en plans courts avec l'heure à l'écran, puis le détail qui fait la différence.`,
    },
    {
      format: "Leçon apprise",
      title: `Ce que j'aurais aimé savoir avant de me lancer : ${t}`,
      hook: `Si je pouvais revenir en arrière, voilà ce que je me dirais.`,
      description: `Partage 3 conseils personnels, chacun illustré par un exemple vécu.`,
    },
    {
      format: "Tendance",
      title: `Pourquoi tout le monde parle de ${t} en ce moment`,
      hook: `Tu as sûrement vu passer ça. Voici ce qu'il faut vraiment en retenir.`,
      description: `Explique l'origine de la tendance, ce qui est utile, et ce qui relève du buzz.`,
    },
  ];
  const tip = PLATFORM_TIP[i.platform];
  return shuffle(templates)
    .slice(0, Math.min(i.count, templates.length))
    .map((tpl) => ({ ...tpl, description: `${tpl.description} Angle ${i.category.toLowerCase()}. ${tip}` }));
}

// ---- Script ----------------------------------------------------------------

const HOOKS: Record<string, (t: string, d: number) => string[]> = {
  Énergique: (t) => [
    `Stop ! Ne scrolle pas : ce que je vais te montrer sur ${t} va tout changer.`,
    `Trois secondes, c'est tout ce qu'il me faut pour te convaincre sur ${t}.`,
  ],
  Pédagogique: (t, d) => [
    `En ${d} secondes, je t'explique l'essentiel sur ${t}.`,
    `Voici ce qu'il faut vraiment comprendre sur ${t}, étape par étape.`,
  ],
  Humoristique: (t) => [
    `Moi qui pensais tout savoir sur ${t}… spoiler : non.`,
    `Personne ne m'avait prévenu pour ${t}, alors je vais te prévenir, moi.`,
  ],
  Inspirant: (t) => [
    `Il y a un an, ${t} me paraissait impossible. Aujourd'hui, regarde.`,
    `Et si ${t} était plus accessible que tu ne le crois ?`,
  ],
  Storytelling: (t) => [
    `Il y a quelques mois, j'ai failli tout abandonner à cause de ${t}.`,
    `Tout a basculé le jour où j'ai compris ce qui clochait avec ${t}.`,
  ],
};

const BRIDGE: Record<string, string> = {
  Énergique: "Allez, à toi de jouer !",
  Pédagogique: "À retenir : une étape à la fois.",
  Humoristique: "Et non, il n'y a pas besoin d'être un génie.",
  Inspirant: "Chaque petit pas compte.",
  Storytelling: "Et c'est exactement ce qui m'a permis de tenir.",
};

const CTA: Record<PlatformId, string> = {
  tiktok: "Abonne-toi pour la suite et partage cette vidéo à quelqu'un qui en a besoin.",
  shorts: "Abonne-toi à la chaîne et dis-moi en commentaire quel sujet tu veux voir ensuite.",
  reels: "Enregistre ce Reel pour plus tard et envoie-le à quelqu'un que ça peut aider.",
};

export function localScript(i: ScriptInput): ScriptContent {
  const t = i.topic;
  const who = i.audience || "beaucoup de gens";
  const bridge = BRIDGE[i.tone] ?? "";
  const roles: Record<string, Omit<ScriptScene, "seconds">> = {
    problem: {
      title: "Le problème",
      narration: `${cap(who)} galèrent avec ${t}. Et ce n'est pas un manque de motivation : c'est souvent un manque de méthode.`,
      visual: `Plan serré face caméra, texte à l'écran : « Le vrai problème avec ${t} ».`,
    },
    why: {
      title: "Pourquoi ça bloque",
      narration: `Le piège, c'est de vouloir tout faire d'un coup. Résultat : on s'éparpille et on abandonne avant d'avoir vu le moindre résultat.`,
      visual: `Montage rapide de situations d'échec ou de confusion, avec un sous-titre qui souligne l'erreur.`,
    },
    step1: {
      title: "Étape 1 — Poser les bases",
      narration: `Étape 1 : pose une base simple. Choisis un seul objectif clair lié à ${t} et note-le noir sur blanc.`,
      visual: `Écran ou feuille montrant l'objectif écrit, avec un chiffre « 1 » animé.`,
    },
    step2: {
      title: "Étape 2 — Passer à l'action",
      narration: `Étape 2 : passe à l'action tout de suite. Fais une première version imparfaite, puis ajuste au fur et à mesure.`,
      visual: `Démonstration en plan large puis gros plan sur le geste clé, avec un chiffre « 2 » à l'écran.`,
    },
    example: {
      title: "Exemple concret",
      narration: `Voilà ce que ça donne chez moi, avec les vrais obstacles et les vrais ajustements que j'ai dû faire.`,
      visual: `Séquence d'exemple réel : captures, objets ou lieux liés à ${t}.`,
    },
    result: {
      title: "Le résultat",
      narration: `En appliquant ça régulièrement, ${t} devient bien plus simple, et tu gagnes en confiance à chaque essai. ${bridge}`.trim(),
      visual: `Plan de résultat final satisfaisant, puis retour face caméra avec un sourire.`,
    },
  };
  const sequences: Record<number, string[]> = {
    3: ["problem", "step1", "result"],
    4: ["problem", "step1", "step2", "result"],
    5: ["problem", "why", "step1", "step2", "result"],
    6: ["problem", "why", "step1", "step2", "example", "result"],
  };
  const n = i.duration <= 15 ? 3 : i.duration <= 30 ? 4 : i.duration <= 60 ? 5 : 6;
  const edge = i.duration <= 30 ? 3 : 5;
  const per = Math.max(2, Math.round((i.duration - edge * 2) / n));
  const scenes = sequences[n].map((k) => ({ ...roles[k], seconds: per }));
  const hook = pick((HOOKS[i.tone] ?? HOOKS["Pédagogique"])(t, i.duration));
  return { hook, scenes, conclusion: CTA[i.platform], duration: i.duration };
}

// ---- Titres, description, hashtags -----------------------------------------

function slugTag(s: string): string {
  const words = s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  return words.map(cap).join("");
}

export function localTitles(i: TitlesInput): TitlePackContent {
  const t = i.topic;
  const T = cap(t);
  let titles: string[];
  let description: string;
  let base: string[];

  if (i.platform === "tiktok") {
    titles = [
      `${T} : ce que personne ne te dit 🤫`,
      `J'ai testé ${t}, voici le résultat 😳`,
      `3 erreurs sur ${t} que tu fais sûrement`,
      `La méthode simple pour ${t} (en 30 secondes)`,
      `Arrête de rater ${t} ❌`,
    ];
    description = `Tu fais sûrement cette erreur avec ${t}. Dis-moi en commentaire où tu en es 👇\n\nSuis-moi pour plus de conseils concrets.`;
    base = ["#fyp", "#pourtoi", "#astuce"];
  } else if (i.platform === "shorts") {
    titles = [
      `${T} : 5 conseils qui changent tout`,
      `Les erreurs à éviter sur ${t}`,
      `${T} expliqué simplement`,
      `Ce que j'aurais aimé savoir sur ${t}`,
      `La vérité sur ${t} en moins d'une minute`,
    ];
    description = `Dans cette vidéo, on fait le point sur ${t} : l'essentiel à retenir en quelques secondes, sans jargon.\n\nAbonne-toi pour ne rien manquer et dis-moi en commentaire quel sujet traiter ensuite. 🔔`;
    base = ["#shorts", "#astuces", "#tuto"];
  } else {
    titles = [
      `${T} ✨ ce que je ferais si je recommençais`,
      `Sauvegarde ça pour plus tard 📌 ${t}`,
      `Le détail qui change tout sur ${t}`,
      `${T} : ma méthode, sans filtre`,
      `Ce qu'on ne te montre jamais sur ${t} 👀`,
    ];
    description = `${T} ✨\n\nSi ce Reel t'a aidé, enregistre-le 📌 et partage-le à quelqu'un qui en a besoin.\n\nDis-moi en commentaire ce que tu en penses 💬`;
    base = ["#reels", "#instagood", "#conseils", "#inspiration", "#viral"];
  }
  if (i.tone === "Humoristique") titles[2] = `${T} : j'ai fait toutes les erreurs pour que tu n'aies pas à les faire 😅`;
  if (i.tone === "Inspirant") titles[2] = `Tu peux y arriver : ${t} pas à pas 🚀`;
  if (i.platform === "shorts") titles = titles.map((x) => x.slice(0, 100));

  const topicTags = [slugTag(t), ...t.split(/\s+/).map(slugTag).filter((w) => w.length >= 4)]
    .map(normalizeHashtag)
    .filter(Boolean);
  const hashtags = Array.from(new Set([...topicTags.slice(0, 3), ...base]));
  return { titles, description, hashtags };
}
