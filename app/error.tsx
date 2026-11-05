"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="standalone">
      <h1>No pudimos cargar esta página.</h1>
      <p>
        Vuelve a intentarlo. Si el problema continúa, revisa la conexión y las
        migraciones de Supabase.
      </p>
      <button className="button" onClick={reset}>
        REINTENTAR
      </button>
    </main>
  );
}
