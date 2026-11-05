import Link from "next/link";
import { configured } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/login-form";
export const metadata = {
  title: "Acceso al CMS",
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
        {configured() ? (
          <>
            <p>Inicia sesión con tu cuenta autorizada.</p>
            <LoginForm />
          </>
        ) : (
          <div className="setup-message">
            <h3>Conecta Supabase para empezar.</h3>
            <p>
              La web está en modo demostración. Para activar el CMS, configura
              las variables de <code>.env.local</code>, aplica la migración y
              crea tu cuenta administradora.
            </p>
            <ol>
              <li>Crea un proyecto en Supabase.</li>
              <li>
                Sigue <code>docs/SUPABASE.md</code>.
              </li>
              <li>Reinicia la aplicación e inicia sesión.</li>
            </ol>
            <p>
              El acceso y los guardados se habilitarán con la conexión real.
            </p>
          </div>
        )}
        <Link className="text-link" href="/">
          VOLVER AL SITIO
        </Link>
      </section>
    </main>
  );
}
