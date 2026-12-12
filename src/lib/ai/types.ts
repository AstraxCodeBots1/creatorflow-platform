import type { PlatformId } from "@/lib/domain";

export type IdeasInput = { category: string; theme: string; platform: PlatformId; count: number };
export type ScriptInput = {
  topic: string;
  platform: PlatformId;
  duration: number;
  tone: string;
  audience: string;
};
export type TitlesInput = { topic: string; platform: PlatformId; tone: string };

export type GenerateResult<T> = {
  engine: "ai" | "local";
  warning?: string;
  data: T;
};
