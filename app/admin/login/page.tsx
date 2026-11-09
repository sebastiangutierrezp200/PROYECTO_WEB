import Image from "next/image";
import Link from "next/link";
import { Disc3, Sparkles, Radio, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acceso al Estudio · LEYMAR Oficial",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="studio-login-root">
      <div className="studio-login-overlay-texture" />

      {/* LEFT COLUMN: Floating Vinyl & Artist Showcase */}
      <section className="studio-login-showcase">
        {/* Brand Bar */}
        <div className="studio-showcase-header">
          <Link href="/" className="studio-logo-wrap" title="Ir a Leymar Oficial">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={160}
              height={48}
              priority
              unoptimized
              className="studio-logo-img"
            />
          </Link>
          <span className="studio-pill-badge">STUDIO CMS</span>
        </div>

        {/* Center: Floating Spinning Vinyl Disc */}
        <div className="studio-showcase-visual">
          <div className="studio-vinyl-wrap">
            <div className="studio-vinyl-glow" />
            <div className="studio-vinyl-disc">
              <div className="studio-vinyl-sheen" />
              <div className="studio-vinyl-label">
                <Image
                  src="/brand/leymar-portrait.png"
                  alt="Leymar"
                  width={140}
                  height={140}
                  priority
                  unoptimized
                  className="studio-vinyl-label-img"
                />
              </div>
              <div className="studio-vinyl-center-hole" />
            </div>
          </div>
        </div>

        {/* Artist Strip & Headings */}
        <div className="studio-showcase-copy">
          <div className="studio-artist-strip">
            <div className="studio-avatar-box">
              <Image
                src="/brand/leymar-portrait.png"
                alt="Leymar"
                width={40}
                height={40}
                priority
                unoptimized
                className="studio-avatar-img"
              />
              <span className="studio-verified-dot">✓</span>
            </div>
            <div className="studio-artist-meta">
              <strong className="studio-artist-name">LEYMAR</strong>
              <span className="studio-artist-tagline">LA PSICÓLOGA DE LA SALSA</span>
            </div>
            <span className="studio-genre-tag">Salsa · Colombia</span>
          </div>

          <h1 className="studio-main-headline">
            Tu voz. Tu universo. <span className="studio-text-accent">Tu sitio.</span>
          </h1>

          <p className="studio-sub-text">
            Consola oficial de administración. Gestiona música, videos, galería y conciertos en vivo.
          </p>

          <div className="studio-feature-chips">
            <span className="studio-chip">
              <Disc3 size={13} className="text-[#FE2CFE]" />
              Catálogo Musical
            </span>
            <span className="studio-chip">
              <Sparkles size={13} className="text-[#ffd21f]" />
              Galería en Vivo
            </span>
            <span className="studio-chip">
              <Radio size={13} className="text-[#F5A1FF]" />
              Shows & Giras
            </span>
          </div>
        </div>

        {/* Showcase Footer */}
        <div className="studio-showcase-footer">
          <span>LEYMAR PRODUCTIONS · SISTEMA PRIVADO DE GESTIÓN</span>
        </div>
      </section>

      {/* RIGHT COLUMN: Login Form in Modern Card */}
      <section className="studio-login-form-pane">
        <div className="studio-login-card">
          <div className="studio-card-top-tag">
            <ShieldCheck size={14} className="text-[#FE2CFE]" />
            <span>ACCESO OFICIAL · ESTUDIO PRIVADO</span>
          </div>

          <div className="studio-form-intro">
            <h2 className="studio-form-title">Bienvenida al Estudio</h2>
            <p className="studio-form-sub">
              Ingresa tus credenciales oficiales para administrar la plataforma.
            </p>
          </div>

          {/* Interactive Login Form */}
          <LoginForm />

          {/* Card Footer */}
          <div className="studio-card-footer">
            <Link href="/" className="studio-return-link">
              ← VOLVER AL SITIO OFICIAL
            </Link>
            <span className="studio-secure-badge">
              🔒 Panel Exclusivo · Cifrado SSL
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
