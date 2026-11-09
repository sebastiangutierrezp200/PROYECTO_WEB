"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound, Sparkles } from "lucide-react";
import { login } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("admin@leymar.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="login-form">
      <label>
        Correo electrónico
        <Input
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@leymar.com"
          autoComplete="username"
          required
        />
      </label>
      <label>
        Contraseña
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            autoComplete="current-password"
            minLength={6}
            required
            style={{ paddingRight: "42px", width: "100%" }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            style={{
              position: "absolute",
              right: "10px",
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </label>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          flexWrap: "wrap",
          marginTop: "2px",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setEmail("admin@leymar.com");
            setPassword("LeymarAdmin2026!");
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "12px",
            fontWeight: 600,
            color: "#f5a1ff",
            background: "rgba(254, 44, 254, 0.12)",
            border: "1px solid rgba(254, 44, 254, 0.28)",
            borderRadius: "999px",
            padding: "5px 12px",
            cursor: "pointer",
          }}
        >
          <KeyRound size={13} />
          <span>Autocompletar acceso oficial</span>
        </button>
      </div>

      {state.error && (
        <p role="alert" className="error-text">
          {state.error}
        </p>
      )}
      <Button disabled={pending}>
        <Sparkles size={15} style={{ marginRight: "6px" }} />
        {pending ? "Ingresando al estudio…" : "Entrar al estudio"}
      </Button>
    </form>
  );
}
