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
    <form action={action} className="login-form-clean">
      {/* Email Input Field */}
      <div className="login-input-group">
        <label htmlFor="login-email" className="login-label">
          Correo electrónico
        </label>
        <div className="login-input-wrapper">
          <Mail size={16} className="login-input-icon" />
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@leymar.com"
            autoComplete="username"
            required
            className="login-input-field"
          />
        </div>
      </div>

      {/* Password Input Field */}
      <div className="login-input-group">
        <label htmlFor="login-password" className="login-label">
          Contraseña
        </label>
        <div className="login-input-wrapper">
          <Lock size={16} className="login-input-icon" />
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
            className="login-input-field"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="login-eye-btn"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      {/* Quick Fill Official Credentials */}
      <div>
        <button
          type="button"
          onClick={handleQuickFill}
          className="login-autofill-btn"
          title="Autocompletar usuario y contraseña oficiales"
        >
          {filledNotice ? (
            <>
              <Check size={13} />
              <span>Credenciales aplicadas</span>
            </>
          ) : (
            <>
              <KeyRound size={13} />
              <span>Autocompletar acceso oficial</span>
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {state.error && (
        <div role="alert" className="login-error-msg">
          <AlertCircle size={15} style={{ display: "inline", verticalAlign: "middle", marginRight: "6px" }} />
          <span>{state.error}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={pending}
        className="login-submit-gold"
      >
        <span>{pending ? "Ingresando al estudio…" : "Entrar al estudio"}</span>
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
