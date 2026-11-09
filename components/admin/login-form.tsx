"use client";
import { useActionState, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Sparkles,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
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
    setTimeout(() => setFilledNotice(false), 3000);
  };

  return (
    <form action={action} className="login-form-ultra">
      {/* Email Input Field */}
      <div className="login-field-group">
        <label htmlFor="login-email" className="login-field-label">
          <span>Correo electrónico</span>
        </label>
        <div className="login-input-wrap">
          <Mail size={17} className="login-input-icon" />
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@leymar.com"
            autoComplete="username"
            required
            className="login-input-modern"
          />
        </div>
      </div>

      {/* Password Input Field */}
      <div className="login-field-group">
        <div className="login-field-label">
          <label htmlFor="login-password">Contraseña</label>
        </div>
        <div className="login-input-wrap">
          <Lock size={17} className="login-input-icon" />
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
            className="login-input-modern"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="login-password-toggle"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* Quick Fill Official Credentials */}
      <div className="login-quickfill-box">
        <button
          type="button"
          onClick={handleQuickFill}
          className="login-quickfill-btn"
          title="Autocompletar usuario y contraseña oficiales"
        >
          {filledNotice ? (
            <>
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>¡Credenciales aplicadas!</span>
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
        <div role="alert" className="login-error-alert">
          <AlertCircle size={16} className="shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={pending}
        className="login-submit-btn"
      >
        {pending ? (
          <>
            <span className="login-spinner" />
            <span>Ingresando al estudio…</span>
          </>
        ) : (
          <>
            <span>Entrar al estudio</span>
            <ArrowRight size={17} />
          </>
        )}
      </button>
    </form>
  );
}
