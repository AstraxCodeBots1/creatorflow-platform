import type { Metadata } from "next";
import ScriptGenerator from "@/components/generators/ScriptGenerator";
import { PageHeader } from "@/components/primitives";
import { isPlatform } from "@/lib/domain";

export const metadata: Metadata = { title: "Générateur de scripts" };

export default async function ScriptsPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Générateur de scripts" description="Accroche, scènes, narration, visuels et conclusion : un script structuré, entièrement modifiable." />
      <ScriptGenerator
        initialTopic={typeof sp.topic === "string" ? sp.topic.slice(0, 200) : ""}
        initialPlatform={isPlatform(sp.platform) ? sp.platform : "tiktok"}
      />
    </>
  );
}
