"use client";
import { useActionState, useEffect, useState, type KeyboardEvent } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Check,
  Loader2,
  ArrowUpCircle,
} from "lucide-react";
import { login } from "@/lib/actions/auth";

function greetingFor(hour: number) {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("admin@leymar.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [filledNotice, setFilledNotice] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [greeting, setGreeting] = useState("Hola");

  useEffect(() => {
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  const handleQuickFill = () => {
    setEmail("admin@leymar.com");
    setPassword("LeymarAdmin2026!");
    setFilledNotice(true);
    setTimeout(() => setFilledNotice(false), 2500);
  };

  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(e.getModifierState?.("CapsLock") ?? false);
  };

  return (
    <>
      <div className="lx-form-intro">
        <span className="lx-greeting">
          <span className="lx-wave" aria-hidden="true">👋</span> {greeting}, Leymar
        </span>
        <h2 className="lx-form-title">
          Entra a tu <span className="lx-gradient-text">estudio</span>
        </h2>
        <p className="lx-form-sub">
          Tu música, tu galería y tus shows, en un solo lugar.
        </p>
      </div>

      <form action={action} className="lx-form">
        {/* Email */}
        <div className="lx-field">
          <Mail size={17} className="lx-field-icon" />
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder=" "
            autoComplete="username"
            required
            className="lx-input"
          />
          <label htmlFor="login-email" className="lx-label">
            Correo electrónico
          </label>
          <span className="lx-field-glow" />
        </div>

        {/* Password */}
        <div className="lx-field">
          <Lock size={17} className="lx-field-icon" />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyUp={checkCaps}
            onKeyDown={checkCaps}
            placeholder=" "
            autoComplete="current-password"
            minLength={6}
            required
            className="lx-input"
          />
          <label htmlFor="login-password" className="lx-label">
            Contraseña
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="lx-eye"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
          <span className="lx-field-glow" />
        </div>

        {capsLock && (
          <div className="lx-caps">
            <ArrowUpCircle size={13} /> Bloq Mayús está activado
          </div>
        )}

        {/* Quick fill */}
        <button
          type="button"
          onClick={handleQuickFill}
          className={`lx-autofill ${filledNotice ? "is-done" : ""}`}
          title="Autocompletar usuario y contraseña oficiales"
        >
          {filledNotice ? (
            <>
              <Check size={14} /> Credenciales oficiales aplicadas
            </>
          ) : (
            <>
              <KeyRound size={14} /> Autocompletar acceso oficial
            </>
          )}
        </button>

        {state.error && (
          <div role="alert" className="lx-error">
            <AlertCircle size={15} className="shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        {/* Submit */}
        <button type="submit" disabled={pending} className="lx-submit">
          <span className="lx-submit-label">
            {pending ? "Abriendo el estudio…" : "Entrar al estudio"}
          </span>
          <span className="lx-submit-icon">
            {pending ? (
              <Loader2 size={17} className="lx-spin" />
            ) : (
              <ArrowRight size={17} />
            )}
          </span>
        </button>
      </form>
    </>
  );
}
