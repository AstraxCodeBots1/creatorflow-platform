import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthFrame from "@/components/AuthFrame";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Créer un compte" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthFrame title="Lance ton studio de création" subtitle="Crée ton compte gratuitement et génère ta première idée en 1 minute.">
      <AuthForm mode="register" />
    </AuthFrame>
  );
}
