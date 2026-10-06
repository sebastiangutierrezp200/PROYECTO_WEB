"use client";
import { useState } from "react";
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
  {
    key: "footer_newsletter",
    label: "Mostrar newsletter en el pie de página",
    type: "boolean",
  },
  { key: "name", label: "Nombre del sitio" },
  { key: "tagline", label: "Eslogan" },
  { key: "contact_success", label: "Confirmación de contacto" },
  { key: "newsletter_success", label: "Confirmación de suscripción" },
  { key: "empty_events", label: "Texto sin conciertos" },
  { key: "empty_press", label: "Texto sin prensa" },
  { key: "empty_music", label: "Texto sin música" },
  { key: "empty_gallery", label: "Texto sin galería" },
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
  return (
    <>
      <div className="admin-heading">
        <div>
          <p className="eyebrow">IDENTIDAD LEYMAR</p>
          <h1>{kind === "appearance" ? "Apariencia" : "Configuración"}</h1>
          <p>
            {kind === "appearance"
              ? "Tu identidad, sin editar código."
              : "Textos generales y mensajes de la web."}
          </p>
        </div>
        <Button
          disabled={busy}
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
          }}
        >
          {busy ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
      <p role="status">{notice}</p>
      <div className="settings-layout">
        <div className="admin-card form-grid">
          {(kind === "appearance" ? appearanceFields : settingsFields).map(
            (f) => (
              <FieldControl
                key={f.key}
                field={f}
                value={data[f.key]}
                options={options}
                onChange={(v) => setData({ ...data, [f.key]: v })}
              />
            ),
          )}
        </div>
        {kind === "appearance" && (
          <aside
            className="theme-preview"
            style={{
              background: String(data.background),
              color: String(data.light),
              borderRadius: Number(data.radius),
              fontFamily: String(data.body_font),
              fontSize: Number(data.base_size),
            }}
          >
            <span style={{ color: String(data.secondary) }}>
              VISTA PREVIA INSTANTÁNEA
            </span>
            <h2 style={{ fontFamily: String(data.heading_font) }}>LEYMAR</h2>
            <p>LA PSICÓLOGA DE LA SALSA</p>
            <div style={{ paddingBlock: Number(data.spacing) / 3 }}>
              Salsa. Voz. Sentimiento.
            </div>
            <span
              className="button"
              style={{
                background:
                  data.button_style === "outline"
                    ? "transparent"
                    : String(data.secondary),
                borderColor: String(data.secondary),
                color:
                  data.button_style === "outline"
                    ? String(data.secondary)
                    : String(data.primary),
                borderRadius: Number(data.radius),
              }}
            >
              ESCUCHAR AHORA
            </span>
          </aside>
        )}
      </div>
    </>
  );
}
