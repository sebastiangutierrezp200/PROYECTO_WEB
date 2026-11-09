import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acceso al Estudio · LEYMAR Oficial",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="login-page">
      <div className="login-brand">
        <Link href="/" className="login-brand-header">
          <Image
            src="/brand/leymar-logo.png"
            alt="LEYMAR"
            width={160}
            height={50}
            priority
            unoptimized
            className="login-brand-logo"
          />
          <span className="login-brand-studio-badge">STUDIO</span>
        </Link>

        <div className="login-brand-body">
          <h1 className="login-brand-title">
            Tu voz.
            <br />
            Tu universo.
            <br />
            <em>Tu sitio.</em>
          </h1>
          <p className="login-brand-text">
            El espacio donde tu música cobra forma.
          </p>
        </div>

        <div className="login-brand-footer">
          <span>LEYMAR OFICIAL · PANEL DE ADMINISTRACIÓN</span>
        </div>
      </div>

      <section className="login-panel">
        <div className="login-panel-inner">
          {/* Logo visible on mobile */}
          <div className="login-mobile-header">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={140}
              height={44}
              priority
              unoptimized
              className="login-mobile-logo"
            />
            <span className="login-mobile-badge">STUDIO</span>
          </div>

          <div className="login-panel-heading">
            <p className="login-eyebrow">ADMINISTRACIÓN</p>
            <h2 className="login-title">Bienvenida al estudio.</h2>
            <p className="login-subtitle">Inicia sesión con tu cuenta autorizada.</p>
          </div>

          <LoginForm />

          <Link className="login-back-link" href="/">
            VOLVER AL SITIO
          </Link>
        </div>
      </section>
    </main>
  );
}
