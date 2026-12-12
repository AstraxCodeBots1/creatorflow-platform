// Modèle de domaine partagé entre le serveur et le client (aucune dépendance Node).

export const PLATFORMS = [
  { id: "tiktok", label: "TikTok" },
  { id: "shorts", label: "YouTube Shorts" },
  { id: "reels", label: "Instagram Reels" },
] as const;
export type PlatformId = (typeof PLATFORMS)[number]["id"];
export const isPlatform = (v: unknown): v is PlatformId => PLATFORMS.some((p) => p.id === v);
export const platformLabel = (id: string) => PLATFORMS.find((p) => p.id === id)?.label ?? id;

export const CATEGORIES = [
  "Éducation",
  "Humour",
  "Lifestyle",
  "Fitness & santé",
  "Cuisine",
  "Tech & IA",
  "Business & finance",
  "Voyage",
  "Mode & beauté",
  "Gaming",
  "Développement personnel",
  "Coulisses & vlog",
] as const;

export const TONES = ["Énergique", "Pédagogique", "Humoristique", "Inspirant", "Storytelling"] as const;
export type Tone = (typeof TONES)[number];

export const DURATIONS = [15, 30, 60, 90] as const;

export const POST_STATUSES = [
  { id: "idea", label: "Idée" },
  { id: "preparing", label: "En préparation" },
  { id: "published", label: "Publiée" },
] as const;
export type PostStatus = (typeof POST_STATUSES)[number]["id"];
export const isPostStatus = (v: unknown): v is PostStatus => POST_STATUSES.some((s) => s.id === v);
export const statusLabel = (id: string) => POST_STATUSES.find((s) => s.id === id)?.label ?? id;

export const CREATION_TYPES = [
  { id: "idea", label: "Idée" },
  { id: "script", label: "Script" },
  { id: "title", label: "Titres" },
] as const;
export type CreationType = (typeof CREATION_TYPES)[number]["id"];
export const isCreationType = (v: unknown): v is CreationType => CREATION_TYPES.some((t) => t.id === v);
export const typeLabel = (id: string) => CREATION_TYPES.find((t) => t.id === id)?.label ?? id;

// ---- Contenus ----------------------------------------------------------

export type IdeaContent = { hook: string; description: string; format: string };
export type GeneratedIdea = IdeaContent & { title: string };

export type ScriptScene = { title: string; narration: string; visual: string; seconds: number };
export type ScriptContent = { hook: string; scenes: ScriptScene[]; conclusion: string; duration: number };

export type TitlePackContent = { titles: string[]; description: string; hashtags: string[] };

export type CreationContent = IdeaContent | ScriptContent | TitlePackContent;

// ---- DTO (ce que le client reçoit) ------------------------------------

export type CreationDTO = {
  id: string;
  type: CreationType;
  title: string;
  platform: PlatformId;
  category: string | null;
  content: CreationContent;
  createdAt: string;
  updatedAt: string;
};

export type PostDTO = {
  id: string;
  title: string;
  platform: PlatformId;
  status: PostStatus;
  scheduledDate: string | null; // YYYY-MM-DD
  notes: string;
  creationId: string | null;
  createdAt: string;
  updatedAt: string;
};

// Limites de caractères indicatives par plateforme (description / légende).
export const CAPTION_LIMITS: Record<PlatformId, number> = {
  tiktok: 2200,
  shorts: 5000,
  reels: 2200,
};
