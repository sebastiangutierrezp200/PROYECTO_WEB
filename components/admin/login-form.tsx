"use client";
import { useActionState, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Check,
} from "lucide-react";
import { login } from "@/lib/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("admin@leymar.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [filledNotice, setFilledNotice] = useState(false);

  const handleQuickFill = () => {
    setEmail("admin@leymar.com");
    setPassword("LeymarAdmin2026!");
    setFilledNotice(true);
    setTimeout(() => setFilledNotice(false), 2500);
  };

  return (
    <form action={action} className="studio-form-root">
      {/* Email Field */}
      <div className="studio-form-field">
        <label htmlFor="login-email" className="studio-form-label">
          Correo electrónico
        </label>
        <div className="studio-input-shell">
          <Mail size={16} className="studio-field-icon" />
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@leymar.com"
            autoComplete="username"
            required
            className="studio-native-input"
          />
        </div>
      </div>

      {/* Password Field */}
      <div className="studio-form-field">
        <label htmlFor="login-password" className="studio-form-label">
          Contraseña
        </label>
        <div className="studio-input-shell">
          <Lock size={16} className="studio-field-icon" />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            autoComplete="current-password"
            minLength={6}
            required
            className="studio-native-input"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="studio-eye-trigger"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Quick Autofill Button */}
      <div className="studio-autofill-wrap">
        <button
          type="button"
          onClick={handleQuickFill}
          className="studio-autofill-button"
          title="Autocompletar usuario y contraseña oficiales"
        >
          {filledNotice ? (
            <>
              <Check size={13} />
              <span>Credenciales oficiales aplicadas</span>
            </>
          ) : (
            <>
              <KeyRound size={13} />
              <span>Autocompletar acceso oficial (admin@leymar.com)</span>
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {state.error && (
        <div role="alert" className="studio-error-banner">
          <AlertCircle size={15} className="shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={pending}
        className="studio-submit-button"
      >
        <span>{pending ? "Ingresando al estudio…" : "ENTRAR AL ESTUDIO"}</span>
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
