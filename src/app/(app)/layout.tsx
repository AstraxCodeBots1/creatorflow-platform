import type { ReactNode } from "react";
import AppShell from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { isAiConfigured } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell user={{ name: user.name, email: user.email }} aiEnabled={isAiConfigured()}>
      {children}
    </AppShell>
  );
}
