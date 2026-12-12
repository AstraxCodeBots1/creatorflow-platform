import type { Metadata } from "next";
import TitlesGenerator from "@/components/generators/TitlesGenerator";
import { PageHeader } from "@/components/primitives";
import { isPlatform } from "@/lib/domain";

export const metadata: Metadata = { title: "Titres, descriptions & hashtags" };

export default async function TitlesPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Titres, descriptions & hashtags" description="Des propositions adaptées à la plateforme choisie, prêtes à copier." />
      <TitlesGenerator
        initialTopic={typeof sp.topic === "string" ? sp.topic.slice(0, 200) : ""}
        initialPlatform={isPlatform(sp.platform) ? sp.platform : "tiktok"}
      />
    </>
  );
}
