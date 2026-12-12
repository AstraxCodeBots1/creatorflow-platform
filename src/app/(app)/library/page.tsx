import type { Metadata } from "next";
import LibraryClient from "@/components/LibraryClient";
import { requireUser } from "@/lib/auth";
import { listCreations } from "@/lib/data";
import { isCreationType } from "@/lib/domain";

export const metadata: Metadata = { title: "Bibliothèque" };
export const dynamic = "force-dynamic";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const items = await listCreations(user.id);
  return (
    <LibraryClient
      initial={items}
      initialType={isCreationType(sp.type) ? sp.type : "all"}
      initialQuery={typeof sp.q === "string" ? sp.q.slice(0, 100) : ""}
    />
  );
}
