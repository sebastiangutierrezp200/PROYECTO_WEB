"use client";
import { useActionState } from "react";
import { login } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} className="login-form">
      <label>
        Correo electrónico
        <Input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Contraseña
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={8}
          required
        />
      </label>
      {state.error && (
        <p role="alert" className="error-text">
          {state.error}
        </p>
      )}
      <Button disabled={pending}>
        {pending ? "Ingresando…" : "Entrar al estudio"}
      </Button>
    </form>
  );
}
