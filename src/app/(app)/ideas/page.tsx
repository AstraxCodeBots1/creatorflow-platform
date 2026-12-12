import type { Metadata } from "next";
import IdeasGenerator from "@/components/generators/IdeasGenerator";
import { PageHeader } from "@/components/primitives";

export const metadata: Metadata = { title: "Générateur d'idées" };

export default function IdeasPage() {
  return (
    <>
      <PageHeader title="Générateur d'idées" description="Choisis une catégorie, donne un thème et obtiens plusieurs angles de vidéos à sauvegarder." />
      <IdeasGenerator />
    </>
  );
}
