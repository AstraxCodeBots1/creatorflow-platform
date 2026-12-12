"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { Button, Field } from "./primitives";
import { inputClass } from "./styles";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api(isRegister ? "/api/auth/register" : "/api/auth/login", "POST", { name, email, password });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {isRegister && (
        <Field label="Nom">
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={60}
            required
          />
        </Field>
      )}
      <Field label="Email">
        <input
          className={inputClass}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </Field>
      <Field label="Mot de passe" hint={isRegister ? "8 caractères minimum." : undefined}>
        <input
          className={inputClass}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 8 : undefined}
          maxLength={128}
          required
        />
      </Field>
      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300 ring-1 ring-red-500/25">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
        {isRegister ? "Créer mon compte" : "Se connecter"}
      </Button>
      <p className="text-center text-sm text-zinc-500">
        {isRegister ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
        <Link href={isRegister ? "/login" : "/register"} className="font-medium text-violet-300 hover:text-violet-200">
          {isRegister ? "Se connecter" : "Créer un compte"}
        </Link>
      </p>
    </form>
  );
}
