import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acceso al Estudio · LEYMAR Oficial",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="studio-login-root">
      <div className="studio-login-overlay-texture" />

      <div className="studio-login-card">
        {/* Top Logo & Studio Badge */}
        <div className="studio-card-header">
          <Link href="/" className="studio-logo-wrap" title="Ir a Leymar Oficial">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={170}
              height={52}
              priority
              unoptimized
              className="studio-logo-img"
            />
          </Link>
          <span className="studio-pill-badge">STUDIO CMS</span>
        </div>

        {/* Artist Profile Banner */}
        <div className="studio-artist-strip">
          <div className="studio-avatar-box">
            <Image
              src="/brand/leymar-portrait.png"
              alt="Leymar"
              width={48}
              height={48}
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

        {/* Editorial Heading */}
        <div className="studio-intro-block">
          <h1 className="studio-main-headline">
            Tu voz. Tu universo. <span className="studio-text-accent">Tu sitio.</span>
          </h1>
          <p className="studio-sub-text">
            Consola oficial de administración. Gestiona música, videos, galería y conciertos en vivo.
          </p>
        </div>

        {/* Interactive Form */}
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
    </main>
  );
}
