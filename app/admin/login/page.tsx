import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acceso al CMS · LEYMAR Studio",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="login-page">
      <div className="login-brand">
        <Link href="/">
          LEYMAR<span>STUDIO</span>
        </Link>
        <h1>
          Tu voz.
          <br />
          Tu universo.
          <br />
          <em>Tu sitio.</em>
        </h1>
        <p>El espacio donde tu música cobra forma.</p>
      </div>
      <section className="login-panel">
        <p className="eyebrow">ADMINISTRACIÓN</p>
        <h2>Bienvenida al estudio.</h2>
        <p>Inicia sesión con tu cuenta autorizada.</p>
        <LoginForm />
        <Link className="text-link" href="/">
          VOLVER AL SITIO
        </Link>
      </section>
    </main>
  );
}
