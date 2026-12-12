import type { Metadata } from "next";
import CalendarClient from "@/components/CalendarClient";
import { requireUser } from "@/lib/auth";
import { listCreations, listPosts } from "@/lib/data";

export const metadata: Metadata = { title: "Calendrier" };
export const dynamic = "force-dynamic";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const [posts, creations] = await Promise.all([listPosts(user.id), listCreations(user.id, 300)]);
  return (
    <CalendarClient
      initialPosts={posts}
      creations={creations.map((c) => ({ id: c.id, title: c.title, type: c.type }))}
      openNew={sp.new === "1"}
    />
  );
}
