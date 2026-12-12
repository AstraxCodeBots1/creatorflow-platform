import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthFrame from "@/components/AuthFrame";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthFrame title="Content de te revoir" subtitle="Connecte-toi pour retrouver tes idées et tes scripts.">
      <AuthForm mode="login" />
    </AuthFrame>
  );
}
