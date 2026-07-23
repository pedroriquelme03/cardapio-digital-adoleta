"use client";

import { useActionState } from "react";
import { login } from "../actions";
import SubmitButton from "@/components/admin/SubmitButton";

export default function LoginPage() {
  const [state, formAction] = useActionState(login, null);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        action={formAction}
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold text-foreground">Painel do Cardápio</h1>
        <p className="mt-1 text-sm text-muted">Informe a senha para continuar.</p>

        <label className="mt-5 block text-sm font-medium text-foreground">
          Senha
          <input
            type="password"
            name="password"
            required
            autoFocus
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary"
          />
        </label>

        {state?.error && (
          <p className="mt-2 text-sm text-red-600">{state.error}</p>
        )}

        <div className="mt-5">
          <SubmitButton className="w-full">Entrar</SubmitButton>
        </div>
      </form>
    </div>
  );
}
