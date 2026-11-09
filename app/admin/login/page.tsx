import Image from "next/image";
import Link from "next/link";
import { Disc3, Camera, Mic2, ShieldCheck, Lock } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { LoginShell } from "@/components/admin/login-shell";
import "./login.css";

export const metadata = {
  title: "Acceso al Estudio · LEYMAR Oficial",
  robots: { index: false, follow: false },
};

const EQ_BARS = Array.from({ length: 32 }, (_, i) => ({
  delay: `${((i * 137) % 900) / 1000}s`,
  duration: `${0.7 + ((i * 53) % 60) / 100}s`,
}));

const RING_TEXT =
  "LEYMAR · LA PSICÓLOGA DE LA SALSA · STUDIO CMS · SALSA · COLOMBIA · ";

export default function Login() {
  return (
    <LoginShell>
      {/* Ambient background */}
      <div className="lx-bg" aria-hidden="true">
        <span className="lx-aurora lx-aurora-a" />
        <span className="lx-aurora lx-aurora-b" />
        <span className="lx-aurora lx-aurora-c" />
        <span className="lx-texture" />
        <span className="lx-grid" />
      </div>

      {/* ============ LEFT: LIVE STAGE ============ */}
      <section className="lx-stage">
        <header className="lx-stage-top">
          <Link href="/" className="lx-logo" title="Ir a Leymar Oficial">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={170}
              height={52}
              priority
              unoptimized
            />
          </Link>
          <div className="lx-top-pills">
            <span className="lx-onair">
              <span className="lx-onair-dot" /> ON AIR
            </span>
            <span className="lx-pill">STUDIO CMS</span>
          </div>
        </header>

        {/* Turntable */}
        <div className="lx-deck">
          <div className="lx-deck-inner">
            <div className="lx-halo" />

            <svg className="lx-ring" viewBox="0 0 300 300" aria-hidden="true">
              <defs>
                <path
                  id="lx-ring-path"
                  d="M150,150 m-128,0 a128,128 0 1,1 256,0 a128,128 0 1,1 -256,0"
                />
              </defs>
              <text>
                <textPath href="#lx-ring-path" textLength="800" lengthAdjust="spacing">
                  {RING_TEXT}
                </textPath>
              </text>
            </svg>

            <div className="lx-vinyl">
              <span className="lx-vinyl-sheen" />
              <span className="lx-vinyl-label">
                <Image
                  src="/brand/leymar-portrait.png"
                  alt="Leymar"
                  width={160}
                  height={160}
                  priority
                  unoptimized
                />
              </span>
              <span className="lx-vinyl-hole" />
            </div>

            <div className="lx-arm" aria-hidden="true">
              <span className="lx-arm-base" />
              <span className="lx-arm-rod" />
              <span className="lx-arm-head" />
            </div>

            {/* Orbiting glass chips */}
            <span className="lx-chip lx-chip-1">
              <Disc3 size={14} /> Catálogo musical
            </span>
            <span className="lx-chip lx-chip-2">
              <Camera size={14} /> Galería en vivo
            </span>
            <span className="lx-chip lx-chip-3">
              <Mic2 size={14} /> Shows & giras
            </span>
          </div>
        </div>

        {/* Copy */}
        <div className="lx-copy">
          <div className="lx-artist">
            <span className="lx-artist-avatar">
              <Image
                src="/brand/leymar-portrait.png"
                alt=""
                width={40}
                height={40}
                unoptimized
              />
              <span className="lx-verified">✓</span>
            </span>
            <span className="lx-artist-meta">
              <strong>LEYMAR</strong>
              <small>LA PSICÓLOGA DE LA SALSA</small>
            </span>
            <span className="lx-genre">Salsa · Colombia</span>
          </div>

          <h1 className="lx-headline">
            Tu voz. Tu universo.{" "}
            <span className="lx-gradient-text">Tu sitio.</span>
          </h1>
          <p className="lx-sub">
            Consola oficial de administración. Gestiona música, videos, galería
            y conciertos en vivo.
          </p>

          <div className="lx-eq" aria-hidden="true">
            {EQ_BARS.map((b, i) => (
              <span
                key={i}
                style={{ animationDelay: b.delay, animationDuration: b.duration }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============ RIGHT: ACCESS CARD ============ */}
      <section className="lx-panel">
        {/* Mobile-only compact hero */}
        <div className="lx-mobile-hero">
          <span className="lx-mini-vinyl">
            <Image
              src="/brand/leymar-portrait.png"
              alt=""
              width={60}
              height={60}
              unoptimized
            />
          </span>
          <div>
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR"
              width={120}
              height={36}
              unoptimized
              className="lx-mobile-logo"
            />
            <span className="lx-onair lx-onair-sm">
              <span className="lx-onair-dot" /> STUDIO CMS
            </span>
          </div>
        </div>

        <div className="lx-card-frame">
          <div className="lx-card">
            <span className="lx-card-tag">
              <ShieldCheck size={14} /> ACCESO OFICIAL · ESTUDIO PRIVADO
            </span>

            <LoginForm />

            <footer className="lx-card-footer">
              <Link href="/" className="lx-back">
                ← Volver al sitio oficial
              </Link>
              <span className="lx-secure">
                <Lock size={11} /> Cifrado SSL
              </span>
            </footer>
          </div>
        </div>

        <p className="lx-copyright">
          © {new Date().getFullYear()} LEYMAR PRODUCTIONS · Sistema privado de gestión
        </p>
      </section>
    </LoginShell>
  );
}
