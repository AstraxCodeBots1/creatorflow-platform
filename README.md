# CreatorFlow

Assistant pour créateurs de contenu (TikTok, YouTube Shorts, Instagram Reels) : idées, scripts par scènes,
titres / descriptions / hashtags, bibliothèque et calendrier éditorial.

## Stack

| Couche | Choix |
| --- | --- |
| Frontend + backend | Next.js (App Router), React, Tailwind CSS v4 |
| Base de données | PostgreSQL + Drizzle ORM |
| Authentification | Email + mot de passe (scrypt), sessions en base, cookie `httpOnly` |
| IA | API compatible OpenAI (`/chat/completions`), appelée **uniquement côté serveur** ; moteur local de secours |
| Déploiement | Vercel + Postgres hébergé (Neon, Supabase…) |

## Arborescence

```
src/
  app/
    page.tsx                  Page d'accueil publique
    (auth)/login, register    Connexion / inscription
    (app)/                    Zone connectée (layout = barre latérale + contrôle de session)
      dashboard, ideas, scripts, titles, library, calendar
    api/
      auth/{register,login,logout}
      generate/{ideas,scripts,titles}   Génération (IA ou moteur local)
      creations[/id]                    CRUD bibliothèque
      posts[/id]                        CRUD calendrier
      health                            Contrôle de santé
  components/                 UI (primitives, éditeurs, générateurs, calendrier, bibliothèque)
  db/                         Connexion Drizzle + schéma (users, sessions, creations, posts)
  lib/
    auth.ts, http.ts          Sessions, garde des routes, limitation de débit, contrôle d'origine
    domain.ts, content.ts     Types partagés, validation / normalisation des contenus
    ai/                       provider (appel API), prompts, local (moteur de secours), index (orchestration)
```

## Lancer en local

```bash
npm install
cp .env.example .env        # puis renseigner DATABASE_URL
npx drizzle-kit push        # crée les tables
npm run dev
```

## Variables d'environnement

| Variable | Obligatoire | Description |
| --- | --- | --- |
| `DATABASE_URL` | oui | Chaîne de connexion PostgreSQL (avec `?sslmode=require` chez la plupart des hébergeurs) |
| `AI_API_KEY` | non | Clé du fournisseur IA. **Sans elle, le moteur local (modèles prédéfinis) est utilisé** et l'interface l'indique |
| `AI_BASE_URL` | non | Défaut `https://api.openai.com/v1` (Groq, OpenRouter, Mistral… fonctionnent aussi) |
| `AI_MODEL` | non | Défaut `gpt-4o-mini` |

Ne jamais committer `.env` (déjà dans `.gitignore`). La clé IA n'est lue que par les routes `/api/generate/*`.

## Déploiement GitHub + Vercel

1. Crée un dépôt GitHub et pousse le projet (`.env` est ignoré).
2. Crée une base PostgreSQL (ex. **Neon**, offre gratuite, inscription requise) et copie sa chaîne de connexion.
3. Applique le schéma une fois, depuis une machine ayant accès à la base :
   `DATABASE_URL="<chaîne>" npx drizzle-kit push`
4. Sur **Vercel** (inscription requise) : *Add New Project* → importe le dépôt GitHub.
5. Dans *Settings → Environment Variables*, ajoute `DATABASE_URL` (et `AI_API_KEY`, `AI_MODEL` si tu veux l'IA).
6. Déploie. Vérifie `https://<ton-domaine>/api/health` → `{"ok":true}`.

### Services externes
- Vercel, Neon/Supabase : gratuits à petite échelle, inscription requise, payants au-delà.
- Fournisseur IA (OpenAI ou autre) : **payant à l'usage**, clé API requise. Optionnel.

## Limites connues
- Le limiteur de débit est en mémoire (par instance serverless) : suffisant contre les abus simples, à remplacer
  par Redis/Upstash pour une limite globale.
- Pas de réinitialisation de mot de passe ni de vérification d'email (nécessitent un service d'envoi d'emails).
- Pas de publication automatique sur les réseaux : le calendrier sert à organiser et suivre.
- Les listes de la bibliothèque et du calendrier sont chargées en une fois (plafond 500 / 1000 éléments par page) ;
  une pagination serait à prévoir pour de gros volumes.
