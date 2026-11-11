export default function PublicLoading() {
  return (
    <section className="site-section route-loading-skeleton" aria-busy="true" aria-label="Cargando contenido">
      <div className="route-skeleton-bar is-eyebrow" />
      <div className="route-skeleton-bar is-title" />
      <div className="route-skeleton-bar is-subtitle" />
      <div className="route-skeleton-card" />
    </section>
  );
}
