import Link from "next/link";

export default function PublicNotFound() {
  return (
    <section className="site-section public-not-found">
      <p className="eyebrow">404 · LEYMAR</p>
      <h1>Esta página no está disponible.</h1>
      <p>
        El enlace que buscas pudo cambiar de nombre. Explora el inicio o conoce
        la historia oficial de LEYMAR.
      </p>
      <div className="hero-actions" style={{ marginTop: 24 }}>
        <Link className="button" href="/" prefetch={true}>
          VOLVER AL INICIO
        </Link>
        <Link className="text-link" href="/leymar" prefetch={true}>
          CONOCE A LEYMAR →
        </Link>
      </div>
    </section>
  );
}
