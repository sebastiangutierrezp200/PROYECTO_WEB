import Image from "next/image";
import Link from "next/link";
import { Sparkles, ShieldCheck, ArrowLeft, Radio, Music2, Zap } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acceso al Estudio · LEYMAR Oficial",
  description: "Panel de administración y estudio exclusivo de LEYMAR.",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="login-page-ultra">
      {/* Dynamic ambient lights */}
      <div className="login-ambient-glow glow-1" />
      <div className="login-ambient-glow glow-2" />
      <div className="login-ambient-glow glow-3" />

      {/* Brand Hero Column (Desktop visual atmosphere) */}
      <div className="login-brand-ultra">
        {/* Top Header with official high-res logo */}
        <div className="login-brand-top">
          <Link href="/" className="login-logo-link" title="Volver al sitio de Leymar">
            <div className="login-logo-container">
              <Image
                src="/brand/leymar-logo.png"
                alt="LEYMAR"
                width={170}
                height={55}
                priority
                unoptimized
                className="login-official-logo"
              />
            </div>
            <div className="login-studio-badge">
              <span className="studio-live-dot" />
              <span>STUDIO CMS</span>
            </div>
          </Link>
        </div>

        {/* Hero Editorial Content */}
        <div className="login-hero-content">
          <div className="login-genre-chip">
            <Radio size={12} className="text-yellow-400 animate-pulse" />
            <span>Salsa Pop · Ritmos Colombianos</span>
          </div>

          <h1 className="login-hero-headline">
            Tu voz.
            <br />
            Tu universo.
            <br />
            <span className="login-gold-gradient">Tu sitio.</span>
          </h1>

          <p className="login-hero-subtext">
            El espacio exclusivo donde tu música, conciertos, videos y galería oficial cobran vida en tiempo real para todos tus seguidores.
          </p>

          {/* Artist Showcase Card with Portrait & Soundwave */}
          <div className="login-artist-card">
            <div className="artist-avatar-wrap">
              <Image
                src="/brand/leymar-portrait.png"
                alt="Leymar"
                width={48}
                height={48}
                className="artist-avatar-img"
                unoptimized
              />
              <span className="artist-verified-badge">✓</span>
            </div>
            <div className="artist-info">
              <strong>LEYMAR</strong>
              <span>Panel Oficial de Artista</span>
            </div>
            <div className="artist-soundwave">
              <span className="bar bar-1" />
              <span className="bar bar-2" />
              <span className="bar bar-3" />
              <span className="bar bar-4" />
            </div>
          </div>

          {/* Quick Studio Features */}
          <div className="login-features-grid">
            <div className="login-feature-item">
              <Zap size={15} className="feature-icon" />
              <span>Publicación instantánea en la web con 1 clic</span>
            </div>
            <div className="login-feature-item">
              <Music2 size={15} className="feature-icon" />
              <span>Control total de canciones y videos en alta fidelidad</span>
            </div>
            <div className="login-feature-item">
              <ShieldCheck size={15} className="feature-icon" />
              <span>Seguridad avanzada y administración blindada</span>
            </div>
          </div>
        </div>

        {/* Brand Footer */}
        <div className="login-brand-footer">
          <p>© {new Date().getFullYear()} LEYMAR · Todos los derechos reservados.</p>
        </div>
      </div>

      {/* Login Card Panel */}
      <section className="login-panel-ultra">
        <div className="login-card-glass">
          {/* Mobile-only logo display */}
          <div className="login-mobile-logo-block">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={160}
              height={52}
              priority
              unoptimized
              className="login-official-logo-mobile"
            />
            <span className="login-mobile-sub">STUDIO · CMS</span>
          </div>

          <div className="login-card-header">
            <div className="login-card-badge">
              <Sparkles size={13} className="badge-sparkle" />
              <span>ADMINISTRACIÓN</span>
            </div>
            <h2>Bienvenida al estudio</h2>
            <p>Inicia sesión con tu cuenta oficial para gestionar la web.</p>
          </div>

          <LoginForm />

          <div className="login-card-footer">
            <Link className="back-to-site-btn" href="/">
              <ArrowLeft size={14} />
              <span>Volver al sitio oficial</span>
            </Link>
            <div className="login-secure-tag">
              <ShieldCheck size={12} />
              <span>Conexión cifrada y segura</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
