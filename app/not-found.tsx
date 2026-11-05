import Link from "next/link";
export default function NotFound() {
  return (
    <main className="standalone">
      <p className="eyebrow">404 · LEYMAR</p>
      <h1>Esta página no está disponible.</h1>
      <Link className="button" href="/">
        VOLVER AL INICIO
      </Link>
    </main>
  );
}
