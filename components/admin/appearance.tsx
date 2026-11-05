"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Palette,
  Sparkles,
  Save,
  ExternalLink,
  Sliders,
  Languages,
  Image as ImageIcon,
  Wand2,
  Type,
  CheckCircle2,
  UserCheck,
  MessageSquareHeart,
  Layers,
} from "lucide-react";
import { saveTheme, saveSettings } from "@/lib/actions/cms";
import { FieldControl } from "./fields";
import { Button } from "@/components/ui/button";
import { str, safeUrl } from "@/lib/utils";
import type { Field, RecordData } from "@/types/cms";

const COLOR_PRESETS = [
  {
    name: "Fucsia & Noche LEYMAR",
    badge: "Oficial",
    colors: {
      primary: "#282829",
      secondary: "#FE2CFE",
      background: "#101012",
      light: "#FFFFFF",
      accent: "#F5A1FF",
    },
  },
  {
    name: "Salsa & Oro Real",
    badge: "Cálido",
    colors: {
      primary: "#1C1917",
      secondary: "#F59E0B",
      background: "#0C0A09",
      light: "#FAFAF9",
      accent: "#FDE68A",
    },
  },
  {
    name: "Violeta Estelar",
    badge: "Moderno",
    colors: {
      primary: "#1E1B4B",
      secondary: "#A855F7",
      background: "#090D16",
      light: "#F8FAFC",
      accent: "#C084FC",
    },
  },
  {
    name: "Rosa Coral & Escenario",
    badge: "Vibrante",
    colors: {
      primary: "#27121E",
      secondary: "#F43F5E",
      background: "#110910",
      light: "#FFF1F2",
      accent: "#FDA4AF",
    },
  },
];

const COLOR_FIELDS: Field[] = [
  { key: "secondary", label: "Color de Acento / Botones", type: "color" },
  { key: "background", label: "Color de Fondo Principal", type: "color" },
  { key: "primary", label: "Color de Superficies", type: "color" },
  { key: "light", label: "Color de Textos", type: "color" },
  { key: "accent", label: "Brillo Secundario", type: "color" },
];

const HERO_LOGO_FIELDS: Field[] = [
  { key: "logo", label: "Logo Principal de la Web", type: "image" },
  { key: "alternate_logo", label: "Logo Alternativo", type: "image" },
  { key: "favicon", label: "Icono de Pestaña (Favicon)", type: "image" },
  {
    key: "background_style",
    label: "Estilo de Portada",
    type: "select",
    options: ["gradient", "solid", "image", "video"],
    optionLabels: {
      gradient: "Degradado Musical",
      solid: "Color Sólido",
      image: "Fotografía",
      video: "Video en Vivo",
    },
  },
  { key: "hero_video", label: "Video de Portada (Hero)", type: "video" },
  { key: "hero_mobile_video", label: "Video para Celulares", type: "video" },
  { key: "hero_poster", label: "Fotografía de Portada (Poster)", type: "image" },
  { key: "hero_overlay", label: "Oscurecimiento de Portada (0 a 1)", type: "number" },
];

const SIDEBAR_CARD_FIELDS: Field[] = [
  {
    key: "sidebar_image",
    label: "Fotografía de Retrato (Tarjeta Lateral)",
    type: "image",
  },
  { key: "sidebar_image_alt", label: "Descripción de la fotografía" },
  { key: "sidebar_badge", label: "Etiqueta Vertical (ej. Salsa · Colombia)" },
  { key: "sidebar_eyebrow", label: "Antetítulo (ej. LA MÚSICA SE SIENTE)" },
  {
    key: "sidebar_description",
    label: "Biografía corta en tarjeta",
    type: "textarea",
  },
  { key: "sidebar_cta_label", label: "Texto del Botón Principal" },
  { key: "sidebar_cta_url", label: "Enlace del Botón Principal", type: "url" },
  { key: "sidebar_secondary_label", label: "Texto del Segundo Botón" },
  { key: "sidebar_secondary_url", label: "Enlace del Segundo Botón", type: "url" },
];

const TYPO_EFFECTS_FIELDS: Field[] = [
  {
    key: "display_mode",
    label: "Modo visual inicial del sitio",
    type: "select",
    options: ["dark", "light"],
    optionLabels: { dark: "Oscuro Elegante", light: "Claro Editorial" },
  },
  {
    key: "heading_font",
    label: "Tipografía de Títulos",
    type: "select",
    options: [
      "Apfel Grotezk",
      "Inter",
      "Arial",
      "Georgia",
      "Verdana",
      "Trebuchet MS",
    ],
  },
  {
    key: "body_font",
    label: "Tipografía de Textos",
    type: "select",
    options: [
      "Apfel Grotezk",
      "Inter",
      "Arial",
      "Georgia",
      "Verdana",
      "Trebuchet MS",
    ],
  },
  {
    key: "button_style",
    label: "Estilo de Botones",
    type: "select",
    options: ["solid", "outline"],
    optionLabels: { solid: "Relleno Vibrante", outline: "Borde Fino" },
  },
  { key: "base_size", label: "Tamaño de letra base (16–24 px)", type: "number" },
  { key: "radius", label: "Redondez de bordes (0–40 px)", type: "number" },
  { key: "spacing", label: "Espaciado entre secciones (32–160 px)", type: "number" },
  { key: "footer_text", label: "Texto de derechos reservados (Pie de página)", type: "textarea" },
  { key: "animations", label: "Activar animaciones dinámicas", type: "boolean" },
  { key: "smooth_scroll", label: "Activar desplazamiento suave", type: "boolean" },
  { key: "header_sticky", label: "Mantener menú fijo arriba", type: "boolean" },
  { key: "cursor", label: "Cursor artístico interactivo", type: "boolean" },
  { key: "loader", label: " Cortina animada al entrar", type: "boolean" },
];

const IDENTITY_MAIN_FIELDS: Field[] = [
  { key: "name", label: "Nombre Oficial del Artista" },
  { key: "tagline", label: "Eslogan / Lema Artístico" },
  {
    key: "footer_newsletter",
    label: "Mostrar formulario de suscripción de fans en el pie de página",
    type: "boolean",
  },
  {
    key: "show_demo_notice",
    label: "Mostrar etiqueta de contenido de demostración",
    type: "boolean",
  },
  { key: "demo_notice", label: "Texto del aviso de demostración" },
];

const IDENTITY_MESSAGES_FIELDS: Field[] = [
  { key: "contact_success", label: "Mensaje automático cuando un fan envía un mensaje de contacto" },
  { key: "newsletter_success", label: "Mensaje automático cuando un fan se suscribe al Newsletter" },
];

const IDENTITY_EMPTY_FIELDS: Field[] = [
  { key: "empty_music", label: "Texto cuando aún no hay lanzamientos publicados" },
  { key: "empty_events", label: "Texto cuando no hay próximos conciertos agendados" },
  { key: "empty_gallery", label: "Texto cuando la galería está en preparación" },
  { key: "empty_press", label: "Texto cuando no hay notas de prensa" },
];

export function SettingsEditor({
  kind,
  initial,
  options,
}: {
  kind: "appearance" | "settings";
  initial: RecordData;
  options: Record<string, RecordData[]>;
}) {
  const [data, setData] = useState<RecordData>(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const handleSave = async () => {
    setBusy(true);
    const result = await (kind === "appearance"
      ? saveTheme(data)
      : saveSettings(data));
    setNotice(
      result.ok
        ? "¡Cambios guardados y aplicados en tiempo real a tu sitio oficial!"
        : result.error || "No se pudo guardar.",
    );
    setBusy(false);
    setTimeout(() => setNotice(""), 4000);
  };

  return (
    <div className="editor-view-container">
      {notice && (
        <div className="editor-toast toast-success" role="status">
          <Sparkles size={16} />
          <span>{notice}</span>
        </div>
      )}

      {/* Vibrant Hero Banner */}
      <div
        className={`collection-hero-banner ${
          kind === "appearance" ? "banner-accent-violet" : "banner-accent-rose"
        }`}
      >
        <div className="collection-hero-left">
          <div className="collection-floating-icon-box">
            {kind === "appearance" ? (
              <Palette size={30} />
            ) : (
              <UserCheck size={30} />
            )}
          </div>
          <div className="collection-hero-copy">
            <div className="collection-badge-chip">
              <Sparkles size={13} />
              <span>
                {kind === "appearance"
                  ? "ESTUDIO DE DISEÑO & MARCA"
                  : "PERFIL OFICIAL DEL ARTISTA"}
              </span>
            </div>
            <h1 className="collection-title">
              {kind === "appearance"
                ? "Diseño, Colores & Portada"
                : "Datos Oficiales del Artista"}
            </h1>
            <p className="collection-subtitle">
              {kind === "appearance"
                ? "Personaliza la paleta de colores, logos, videos de portada, retrato lateral y tipografías con vista previa en vivo."
                : "Configura tu nombre artístico, eslogan oficial y mensajes automáticos para tus seguidores."}
            </p>
          </div>
        </div>

        <div className="collection-header-actions">
          <Link
            href="/"
            target="_blank"
            className="btn-secondary-outline"
            style={{ textDecoration: "none" }}
          >
            <ExternalLink size={15} />
            <span>Ver web en vivo</span>
          </Link>

          <Button
            disabled={busy}
            className="btn-primary-glow"
            onClick={handleSave}
          >
            <Save size={16} />
            <span>{busy ? "Aplicando…" : "Guardar y Aplicar"}</span>
          </Button>
        </div>
      </div>

      {kind === "appearance" ? (
        <div className="appearance-studio-grid">
          <div className="editor-fields-stack">
            {/* 1. 1-Click Color Presets */}
            <div className="admin-card studio-animated-card">
              <div className="editor-section-header">
                <div className="editor-header-left">
                  <div className="editor-icon-badge">
                    <Wand2 size={22} />
                  </div>
                  <div>
                    <div className="editor-title-row">
                      <span className="studio-step-pill">Paso 01</span>
                      <h2 className="editor-section-title">
                        Paletas de Color Instantáneas (1 Clic)
                      </h2>
                    </div>
                    <p className="editor-section-subtitle">
                      Elige una combinación profesional o personaliza cada color abajo.
                    </p>
                  </div>
                </div>
              </div>

              <div className="color-presets-grid">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className="color-preset-card"
                    onClick={() => {
                      setData({ ...data, ...preset.colors });
                      setNotice(`Paleta "${preset.name}" seleccionada. Pulsa Guardar para aplicarla.`);
                      setTimeout(() => setNotice(""), 3500);
                    }}
                  >
                    <div className="preset-swatches">
                      {Object.values(preset.colors).map((hex, i) => (
                        <span
                          key={i}
                          className="preset-swatch-dot"
                          style={{ background: hex }}
                        />
                      ))}
                    </div>
                    <div className="preset-info">
                      <strong>{preset.name}</strong>
                      <span className="preset-tag">{preset.badge}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="color-pickers-row">
                {COLOR_FIELDS.map((f) => (
                  <div key={f.key} className="visual-color-card">
                    <div
                      className="visual-color-preview"
                      style={{ background: str(data[f.key] || "#fe2cfe") }}
                    >
                      <input
                        type="color"
                        aria-label={f.label}
                        value={str(data[f.key] || "#fe2cfe")}
                        onChange={(e) =>
                          setData({ ...data, [f.key]: e.target.value })
                        }
                        className="visual-color-native-input"
                      />
                    </div>
                    <div className="visual-color-meta">
                      <strong>{f.label}</strong>
                      <code>{str(data[f.key] || "#fe2cfe").toUpperCase()}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Logos & Hero Video/Poster */}
            <div className="admin-card studio-animated-card">
              <div className="editor-section-header">
                <div className="editor-header-left">
                  <div className="editor-icon-badge">
                    <ImageIcon size={22} />
                  </div>
                  <div>
                    <div className="editor-title-row">
                      <span className="studio-step-pill">Paso 02</span>
                      <h2 className="editor-section-title">
                        Logos Oficiales y Portada Multimedia
                      </h2>
                    </div>
                    <p className="editor-section-subtitle">
                      Sube directamente tu logo oficial, icono y el video o foto de fondo de tu portada.
                    </p>
                  </div>
                </div>
              </div>
              <div className="form-grid">
                {HERO_LOGO_FIELDS.map((f) => (
                  <FieldControl
                    key={f.key}
                    field={f}
                    value={data[f.key]}
                    options={options}
                    onChange={(v) => setData({ ...data, [f.key]: v })}
                  />
                ))}
              </div>
            </div>

            {/* 3. Sidebar Artist Card */}
            <div className="admin-card studio-animated-card">
              <div className="editor-section-header">
                <div className="editor-header-left">
                  <div className="editor-icon-badge">
                    <UserCheck size={22} />
                  </div>
                  <div>
                    <div className="editor-title-row">
                      <span className="studio-step-pill">Paso 03</span>
                      <h2 className="editor-section-title">
                        Tarjeta de Presentación Lateral (Retrato & Bienvenida)
                      </h2>
                    </div>
                    <p className="editor-section-subtitle">
                      Configura la foto y los botones de presentación que acompañan a tus visitantes.
                    </p>
                  </div>
                </div>
              </div>
              <div className="form-grid">
                {SIDEBAR_CARD_FIELDS.map((f) => (
                  <FieldControl
                    key={f.key}
                    field={f}
                    value={data[f.key]}
                    options={options}
                    onChange={(v) => setData({ ...data, [f.key]: v })}
                  />
                ))}
              </div>
            </div>

            {/* 4. Typography & Dynamic Effects */}
            <div className="admin-card studio-animated-card">
              <div className="editor-section-header">
                <div className="editor-header-left">
                  <div className="editor-icon-badge">
                    <Type size={22} />
                  </div>
                  <div>
                    <div className="editor-title-row">
                      <span className="studio-step-pill">Paso 04</span>
                      <h2 className="editor-section-title">
                        Tipografía, Bordes y Efectos Dinámicos
                      </h2>
                    </div>
                    <p className="editor-section-subtitle">
                      Ajusta las fuentes, redondez de tarjetas y animaciones interactivas.
                    </p>
                  </div>
                </div>
              </div>
              <div className="form-grid">
                {TYPO_EFFECTS_FIELDS.map((f) => (
                  <FieldControl
                    key={f.key}
                    field={f}
                    value={data[f.key]}
                    options={options}
                    onChange={(v) => setData({ ...data, [f.key]: v })}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Interactive Live Website Simulator */}
          <aside className="appearance-live-simulator-col">
            <div className="browser-mockup-card">
              <div className="browser-mockup-topbar">
                <div className="browser-dots">
                  <span className="b-dot red" />
                  <span className="b-dot yellow" />
                  <span className="b-dot green" />
                </div>
                <div className="browser-url-bar">leymar-oficial.web · En vivo</div>
              </div>

              <div
                className="browser-mockup-stage"
                style={{
                  background: String(data.background || "#101012"),
                  color: String(data.light || "#ffffff"),
                  fontFamily: String(data.body_font || "Inter"),
                }}
              >
                <div className="mockup-nav-row">
                  {data.logo ? (
                    <img
                      src={safeUrl(str(data.logo))}
                      alt="Logo"
                      className="mockup-logo-img"
                    />
                  ) : (
                    <strong>LEYMAR</strong>
                  )}
                  <span
                    className="mockup-badge-pill"
                    style={{
                      borderColor: String(data.secondary || "#fe2cfe"),
                      color: String(data.accent || "#f5a1ff"),
                    }}
                  >
                    {str(data.sidebar_badge || "Salsa · Colombia")}
                  </span>
                </div>

                {Boolean(data.sidebar_image) && (
                  <div className="mockup-portrait-frame">
                    <img
                      src={safeUrl(str(data.sidebar_image))}
                      alt="Retrato"
                      className="mockup-portrait-img"
                      style={{
                        borderRadius: `${Math.min(Number(data.radius || 12), 28)}px`,
                      }}
                    />
                  </div>
                )}

                <span
                  className="mockup-eyebrow"
                  style={{ color: String(data.secondary || "#fe2cfe") }}
                >
                  {str(data.sidebar_eyebrow || "LA MÚSICA SE SIENTE")}
                </span>

                <h2
                  className="mockup-hero-heading"
                  style={{ fontFamily: String(data.heading_font || "Inter") }}
                >
                  LEYMAR
                </h2>

                <p className="mockup-desc">
                  {str(
                    data.sidebar_description ||
                      "Salsa, pop y ritmos colombianos.",
                  )}
                </p>

                <div className="mockup-cta-row">
                  <span
                    className="mockup-cta-btn"
                    style={{
                      background:
                        data.button_style === "outline"
                          ? "transparent"
                          : String(data.secondary || "#fe2cfe"),
                      border: `2px solid ${String(data.secondary || "#fe2cfe")}`,
                      color:
                        data.button_style === "outline"
                          ? String(data.secondary || "#fe2cfe")
                          : "#ffffff",
                      borderRadius: `${Number(data.radius || 8)}px`,
                    }}
                  >
                    {str(data.sidebar_cta_label || "ESCUCHAR AHORA")}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* SETTINGS VIEW (/admin/settings) — DATOS OFICIALES DEL ARTISTA */
        <div className="editor-fields-stack">
          {/* Live Artist Identity Showcase Card */}
          <div className="artist-identity-live-banner">
            <div className="identity-avatar-orb">
              <span>{str(data.name || "L").charAt(0).toUpperCase()}</span>
            </div>
            <div className="identity-live-info">
              <span className="identity-verified-pill">
                <CheckCircle2 size={13} /> PERFIL OFICIAL VERIFICADO
              </span>
              <h2>{str(data.name || "LEYMAR")}</h2>
              <p>{str(data.tagline || "LA PSICÓLOGA DE LA SALSA")}</p>
            </div>
            <div className="identity-live-badges">
              <span className="id-stat-chip">
                Newsletter: {data.footer_newsletter ? "Activo ✓" : "Oculto"}
              </span>
              <span className="id-stat-chip">
                Idiomas: Español + Inglés
              </span>
            </div>
          </div>

          <div className="admin-card studio-animated-card">
            <div className="editor-section-header">
              <div className="editor-header-left">
                <div className="editor-icon-badge">
                  <Sparkles size={22} />
                </div>
                <div>
                  <div className="editor-title-row">
                    <span className="studio-step-pill">Ajuste 01</span>
                    <h2 className="editor-section-title">
                      Nombre Artístico, Eslogan & Pie de Página
                    </h2>
                  </div>
                  <p className="editor-section-subtitle">
                    Estos datos aparecen en el encabezado, pestaña del navegador y pie de página.
                  </p>
                </div>
              </div>
            </div>
            <div className="form-grid">
              {IDENTITY_MAIN_FIELDS.map((f) => (
                <FieldControl
                  key={f.key}
                  field={f}
                  value={data[f.key]}
                  options={options}
                  onChange={(v) => setData({ ...data, [f.key]: v })}
                />
              ))}
            </div>
          </div>

          <div className="admin-card studio-animated-card">
            <div className="editor-section-header">
              <div className="editor-header-left">
                <div className="editor-icon-badge">
                  <MessageSquareHeart size={22} />
                </div>
                <div>
                  <div className="editor-title-row">
                    <span className="studio-step-pill">Ajuste 02</span>
                    <h2 className="editor-section-title">
                      Mensajes de Confirmación para Fans y Contrataciones
                    </h2>
                  </div>
                  <p className="editor-section-subtitle">
                    Personaliza la respuesta automática que ven tus seguidores al escribirte o suscribirse.
                  </p>
                </div>
              </div>
            </div>
            <div className="form-grid">
              {IDENTITY_MESSAGES_FIELDS.map((f) => (
                <FieldControl
                  key={f.key}
                  field={f}
                  value={data[f.key]}
                  options={options}
                  onChange={(v) => setData({ ...data, [f.key]: v })}
                />
              ))}
            </div>
          </div>

          <div className="admin-card studio-animated-card">
            <div className="editor-section-header">
              <div className="editor-header-left">
                <div className="editor-icon-badge">
                  <Layers size={22} />
                </div>
                <div>
                  <div className="editor-title-row">
                    <span className="studio-step-pill">Ajuste 03</span>
                    <h2 className="editor-section-title">
                      Textos de Secciones en Preparación
                    </h2>
                  </div>
                  <p className="editor-section-subtitle">
                    Mensajes elegantes que se muestran cuando una sección aún no tiene elementos publicados.
                  </p>
                </div>
              </div>
            </div>
            <div className="form-grid">
              {IDENTITY_EMPTY_FIELDS.map((f) => (
                <FieldControl
                  key={f.key}
                  field={f}
                  value={data[f.key]}
                  options={options}
                  onChange={(v) => setData({ ...data, [f.key]: v })}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
