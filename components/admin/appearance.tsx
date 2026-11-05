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
} from "lucide-react";
import { saveTheme, saveSettings } from "@/lib/actions/cms";
import { FieldControl } from "./fields";
import { Button } from "@/components/ui/button";
import type { Field, RecordData } from "@/types/cms";

const appearanceFields: Field[] = [
  {
    key: "display_mode",
    label: "Isak · Tema inicial",
    type: "select",
    options: ["dark", "light"],
    optionLabels: { dark: "Oscuro", light: "Claro" },
  },
  {
    key: "sidebar_image",
    label: "Tarjeta lateral · Fotografía",
    type: "image",
  },
  { key: "sidebar_image_alt", label: "Descripción de la fotografía" },
  { key: "sidebar_badge", label: "Tarjeta lateral · Etiqueta vertical" },
  { key: "sidebar_eyebrow", label: "Tarjeta lateral · Antetítulo" },
  {
    key: "sidebar_description",
    label: "Tarjeta lateral · Descripción",
    type: "textarea",
  },
  { key: "sidebar_cta_label", label: "Tarjeta lateral · Botón principal" },
  {
    key: "sidebar_cta_url",
    label: "Tarjeta lateral · Enlace principal",
    type: "url",
  },
  { key: "sidebar_secondary_label", label: "Tarjeta lateral · Segundo enlace" },
  {
    key: "sidebar_secondary_url",
    label: "Tarjeta lateral · Destino secundario",
    type: "url",
  },
  ...["primary", "secondary", "background", "light", "accent"].map(
    (key, i) => ({
      key,
      label: [
        "Color principal",
        "Color secundario",
        "Fondo",
        "Texto",
        "Acento",
      ][i],
      type: "color" as const,
    }),
  ),
  {
    key: "heading_font",
    label: "Tipografía de títulos",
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
    label: "Tipografía de texto",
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
  { key: "base_size", label: "Tamaño base (16–24 px)", type: "number" },
  { key: "radius", label: "Radio de bordes (0–40 px)", type: "number" },
  { key: "spacing", label: "Espaciado global (32–160 px)", type: "number" },
  { key: "logo", label: "Logo principal", type: "image" },
  { key: "alternate_logo", label: "Logo alternativo", type: "image" },
  { key: "favicon", label: "Favicon", type: "image" },
  {
    key: "button_style",
    label: "Botones",
    type: "select",
    options: ["solid", "outline"],
  },
  {
    key: "background_style",
    label: "Fondo predeterminado",
    type: "select",
    options: ["gradient", "solid", "image", "video"],
  },
  { key: "hero_video", label: "Video hero", type: "video" },
  { key: "hero_mobile_video", label: "Video hero móvil", type: "video" },
  { key: "hero_poster", label: "Imagen / poster hero", type: "image" },
  { key: "hero_overlay", label: "Overlay hero (0 a 1)", type: "number" },
  { key: "header_sticky", label: "Cabecera fija", type: "boolean" },
  { key: "animations", label: "Animaciones", type: "boolean" },
  { key: "smooth_scroll", label: "Scroll suave", type: "boolean" },
  { key: "cursor", label: "Cursor resaltado (escritorio)", type: "boolean" },
  { key: "loader", label: "Entrada animada de marca", type: "boolean" },
  { key: "footer_text", label: "Texto legal del pie", type: "textarea" },
];

const settingsFields: Field[] = [
  { key: "name", label: "Nombre del artista / sitio" },
  { key: "tagline", label: "Eslogan oficial" },
  {
    key: "footer_newsletter",
    label: "Mostrar newsletter en el pie de página",
    type: "boolean",
  },
  { key: "contact_success", label: "Mensaje de confirmación de contacto" },
  { key: "newsletter_success", label: "Mensaje de confirmación de suscripción" },
  { key: "empty_events", label: "Texto cuando no hay conciertos" },
  { key: "empty_press", label: "Texto cuando no hay prensa" },
  { key: "empty_music", label: "Texto cuando no hay música" },
  { key: "empty_gallery", label: "Texto cuando no hay galería" },
  { key: "demo_notice", label: "Aviso de demostración" },
  {
    key: "show_demo_notice",
    label: "Mostrar aviso de demostración",
    type: "boolean",
  },
];

appearanceFields.push(
  ...appearanceFields
    .filter((f) =>
      [
        "sidebar_badge",
        "sidebar_eyebrow",
        "sidebar_description",
        "sidebar_cta_label",
        "sidebar_secondary_label",
        "footer_text",
      ].includes(f.key),
    )
    .map((f) => ({ ...f, key: `${f.key}_en`, label: `${f.label} · English` })),
);

settingsFields.push(
  ...settingsFields
    .filter((f) => f.type !== "boolean" && f.key !== "name")
    .map((f) => ({ ...f, key: `${f.key}_en`, label: `${f.label} · English` })),
);

export function SettingsEditor({
  kind,
  initial,
  options,
}: {
  kind: "appearance" | "settings";
  initial: RecordData;
  options: Record<string, RecordData[]>;
}) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const allFields = kind === "appearance" ? appearanceFields : settingsFields;
  const mainFields = allFields.filter((f) => !f.key.endsWith("_en"));
  const enFields = allFields.filter((f) => f.key.endsWith("_en"));

  return (
    <div className="editor-view-container">
      {notice && (
        <div className="editor-toast toast-success" role="status">
          <Sparkles size={16} />
          <span>{notice}</span>
        </div>
      )}

      {/* Top Sticky Studio Bar */}
      <div className="editor-top-bar">
        <div className="editor-top-left">
          <div className="collection-badge-chip" style={{ marginBottom: 0 }}>
            {kind === "appearance" ? (
              <Palette size={14} />
            ) : (
              <Sliders size={14} />
            )}
            <span>ESTUDIO DE IDENTIDAD</span>
          </div>
          <div className="editor-title-block">
            <h1 className="editor-heading-title">
              {kind === "appearance"
                ? "Diseño, Colores & Portada"
                : "Datos Oficiales del Artista"}
            </h1>
            <p className="text-xs text-slate-400 m-0">
              {kind === "appearance"
                ? "Personaliza colores, tipografías, logos y videos principales de tu sitio."
                : "Configura el nombre oficial, eslogan y mensajes automáticos de la web."}
            </p>
          </div>
        </div>

        <div className="editor-top-actions">
          <Link href="/" target="_blank" className="btn-view-public-section">
            <ExternalLink size={14} />
            <span>Ver web en vivo</span>
          </Link>

          <Button
            disabled={busy}
            className="btn-publish-glow"
            onClick={async () => {
              setBusy(true);
              const result = await (kind === "appearance"
                ? saveTheme(data)
                : saveSettings(data));
              setNotice(
                result.ok
                  ? "Cambios guardados y aplicados al sitio."
                  : result.error || "No se pudo guardar.",
              );
              setBusy(false);
              setTimeout(() => setNotice(""), 4000);
            }}
          >
            <Save size={15} />
            <span>{busy ? "Guardando…" : "Guardar cambios"}</span>
          </Button>
        </div>
      </div>

      <div className={kind === "appearance" ? "settings-layout" : "editor-single-pane"}>
        <div className="editor-fields-stack">
          <div className="admin-card editor-form-card">
            <div className="editor-section-header">
              <div className="flex items-center gap-2">
                {kind === "appearance" ? (
                  <Wand2 size={18} className="text-fuchsia-400" />
                ) : (
                  <ImageIcon size={18} className="text-fuchsia-400" />
                )}
                <div>
                  <h2 className="editor-section-title">
                    {kind === "appearance"
                      ? "Ajustes Visuales, Logos y Multimedia"
                      : "Información General de la Web"}
                  </h2>
                  <p className="editor-section-subtitle">
                    Cada cambio que guardes se aplica automáticamente en todo el sitio público.
                  </p>
                </div>
              </div>
            </div>

            <div className="form-grid">
              {mainFields.map((f) => (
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

          {enFields.length > 0 && (
            <details className="admin-card admin-advanced-accordion">
              <summary className="advanced-accordion-summary">
                <div className="summary-left">
                  <Languages size={17} className="text-fuchsia-400" />
                  <div>
                    <strong>Traducción al Inglés (Opcional)</strong>
                    <span>
                      Textos secundarios para visitantes que cambien el idioma a EN
                    </span>
                  </div>
                </div>
                <span className="summary-pill">Expandir</span>
              </summary>
              <div className="advanced-accordion-body">
                <div className="form-grid">
                  {enFields.map((f) => (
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
            </details>
          )}
        </div>

        {kind === "appearance" && (
          <aside
            className="theme-preview studio-theme-preview-card"
            style={{
              background: String(data.background || "#070913"),
              color: String(data.light || "#ffffff"),
              borderRadius: Number(data.radius || 18),
              fontFamily: String(data.body_font || "Inter"),
              fontSize: Number(data.base_size || 16),
            }}
          >
            <span
              className="preview-eyebrow-pill"
              style={{ color: String(data.secondary || "#fe2cfe") }}
            >
              ✦ VISTA PREVIA EN VIVO
            </span>
            <h2 style={{ fontFamily: String(data.heading_font || "Inter") }}>
              LEYMAR
            </h2>
            <p>LA PSICÓLOGA DE LA SALSA</p>
            <div style={{ paddingBlock: Number(data.spacing || 64) / 3 }}>
              Salsa. Voz. Sentimiento.
            </div>
            <span
              className="button"
              style={{
                background:
                  data.button_style === "outline"
                    ? "transparent"
                    : String(data.secondary || "#fe2cfe"),
                borderColor: String(data.secondary || "#fe2cfe"),
                color:
                  data.button_style === "outline"
                    ? String(data.secondary || "#fe2cfe")
                    : String(data.primary || "#090d16"),
                borderRadius: Number(data.radius || 12),
              }}
            >
              ESCUCHAR AHORA
            </span>
          </aside>
        )}
      </div>
    </div>
  );
}
