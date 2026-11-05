"use client";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Trash2,
  Plus,
  Pencil,
  MoveVertical,
} from "lucide-react";
import { useState, useId } from "react";
import { blockName, moveBlock, duplicateBlock } from "@/lib/blocks";
import { blockLabels, blockTypes } from "@/lib/registry";
import { FieldControl } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import type { Block, Field, RecordData } from "@/types/cms";
const common: Field[] = [
  { key: "title", label: "Título" },
  { key: "subtitle", label: "Subtítulo" },
  { key: "body", label: "Texto", type: "rich" },
  { key: "cta_label", label: "Texto del botón" },
  { key: "cta_url", label: "Destino del botón", type: "url" },
];
export function BlockEditor({
  value,
  onChange,
  options,
}: {
  value: Block[];
  onChange: (v: Block[]) => void;
  options: Record<string, RecordData[]>;
}) {
  const [newType, setNewType] = useState("heading");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const move = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id)
      onChange(
        moveBlock(
          value,
          String(active.id),
          value.findIndex((b) => b.id === over.id),
        ),
      );
  };
  return (
    <div className="block-builder">
      <p className="builder-help">
        Arrastra el asa para cambiar el orden. También puedes usar «Mover» y
        elegir una posición. Guarda el borrador y pulsa «Publicar» para
        actualizar la web.
      </p>
      <div className="builder-add">
        <select
          aria-label="Tipo de bloque"
          className="input"
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
        >
          {blockTypes.map((t) => (
            <option key={t} value={t}>
              {blockLabels[t]}
            </option>
          ))}
        </select>
        <Button
          type="button"
          onClick={() =>
            onChange([
              ...value,
              {
                id: crypto.randomUUID(),
                type: newType,
                enabled: true,
                content: { title: blockLabels[newType] },
                styles: { padding: 96, alignment: "left" },
              },
            ])
          }
        >
          <Plus size={16} />
          Añadir bloque
        </Button>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={move}
      >
        <SortableContext
          items={value.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {value.map((b, index) => (
            <SortableBlock
              key={b.id}
              block={b}
              index={index}
              total={value.length}
              onMove={(to) => onChange(moveBlock(value, b.id, to))}
              options={options}
              onChange={(next) =>
                onChange(value.map((item) => (item.id === b.id ? next : item)))
              }
              onDelete={() =>
                onChange(value.filter((item) => item.id !== b.id))
              }
              onCopy={() => {
                const next = [...value];
                next.splice(
                  index + 1,
                  0,
                  duplicateBlock(b, crypto.randomUUID()),
                );
                onChange(next);
              }}
            />
          ))}
        </SortableContext>
      </DndContext>
      {!value.length && (
        <p className="empty-state">Añade el primer bloque de esta página.</p>
      )}
    </div>
  );
}
function SortableBlock({
  block: b,
  index,
  total,
  onMove,
  onChange,
  onDelete,
  onCopy,
  options,
}: {
  block: Block;
  index: number;
  total: number;
  onMove: (to: number) => void;
  onChange: (b: Block) => void;
  onDelete: () => void;
  onCopy: () => void;
  options: Record<string, RecordData[]>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: b.id });
  const [open, setOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  const panelId = useId();
  const isHero = b.type.startsWith("hero");
  const background =
    b.content.background_type || (b.type === "hero_image" ? "image" : "video");
  const fields: Field[] = [
    { key: "admin_label", label: "Nombre del bloque en el editor" },
    ...(isHero ? common.filter((f) => f.key !== "body") : common),
  ];
  if (isHero)
    fields.push(
      { key: "eyebrow", label: "Antetítulo" },
      {
        key: "background_type",
        label: "Tipo de fondo",
        type: "select",
        options: ["gradient", "solid", "image", "video"],
        optionLabels: {
          gradient: "Degradado",
          solid: "Color sólido",
          image: "Imagen",
          video: "Video",
        },
      },
      { key: "secondary_label", label: "Botón secundario" },
      { key: "secondary_url", label: "Destino secundario", type: "url" },
      { key: "bottom_label", label: "Texto inferior" },
      {
        key: "audio_control",
        label: "Mostrar control de sonido",
        type: "select",
        options: ["false", "true"],
      },
    );
  if (
    ["hero_video", "hero_image", "image", "image_text", "video"].includes(
      b.type,
    )
  )
    fields.push(
      {
        key: "image",
        label: "Imagen / poster",
        type: "image",
        pickerLabel: "Cambiar imagen",
      },
      { key: "alt", label: "Descripción de la imagen" },
    );
  if ((isHero && background === "video") || b.type === "video")
    fields.push(
      {
        key: "video",
        label: "Video",
        type: "video",
        pickerLabel: "Cambiar video",
      },
      {
        key: "mobile_video",
        label: "Video móvil",
        type: "video",
        pickerLabel: "Cambiar video móvil",
      },
    );
  if (b.type === "video")
    fields.push({
      key: "collection",
      label: "Mostrar todos los videos del CMS",
      type: "select",
      options: ["false", "true"],
    });
  if (b.type.endsWith("_embed"))
    fields.push({ key: "url", label: "Enlace del reproductor", type: "url" });
  if (b.type === "quote")
    fields.push({
      key: "testimonial_id",
      label: "Testimonio publicado (opcional)",
      type: "relation",
      relation: "testimonials",
    });
  if (b.type === "stats")
    fields.push({
      key: "items",
      label: "Una cifra por línea: valor | etiqueta",
      type: "textarea",
    });
  if (b.type === "logo_cloud")
    fields.push(
      {
        key: "images",
        label: "URLs de logos, una por línea",
        type: "textarea",
      },
      {
        key: "labels",
        label: "Nombres de los logos, uno por línea",
        type: "textarea",
      },
    );
  if (b.type === "custom_html")
    fields.push({
      key: "html",
      label: "HTML seguro (sin scripts ni formularios)",
      type: "textarea",
    });
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`block-card ${!b.enabled ? "disabled-block" : ""}`}
      aria-label={blockName(b)}
    >
      <div className="block-bar">
        <button
          type="button"
          className="icon-button drag-handle"
          {...attributes}
          {...listeners}
          aria-label={`Mover bloque ${index + 1}`}
        >
          <GripVertical size={18} />
        </button>
        <button
          type="button"
          className="block-title"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={panelId}
        >
          <small>{String(index + 1).padStart(2, "0")}</small>
          {blockName(b)}
          <span>{b.content.title}</span>
        </button>
      </div>
      <div className="block-actions">
        <button
          type="button"
          className="block-action"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={panelId}
        >
          <Pencil size={15} />
          {open ? "Cerrar edición" : "Editar"}
        </button>
        <button
          type="button"
          className="block-action"
          aria-label={b.enabled ? "Ocultar bloque" : "Activar bloque"}
          onClick={() => onChange({ ...b, enabled: !b.enabled })}
        >
          {b.enabled ? <Eye size={17} /> : <EyeOff size={17} />}
          {b.enabled ? "Ocultar" : "Mostrar"}
        </button>
        <button
          type="button"
          className="block-action"
          onClick={onCopy}
          aria-label="Duplicar bloque"
        >
          <Copy size={17} />
          Duplicar
        </button>
        <button
          type="button"
          className="block-action"
          onClick={() => setMoving(!moving)}
          aria-expanded={moving}
        >
          <MoveVertical size={16} />
          Mover
        </button>
        <button
          type="button"
          className="block-action"
          onClick={onDelete}
          aria-label="Eliminar bloque"
        >
          <Trash2 size={17} />
          Eliminar
        </button>
      </div>
      {moving && (
        <div className="block-move">
          <label>
            Mover a posición
            <select
              className="input"
              value={index}
              onChange={(event) => {
                onMove(Number(event.target.value));
                setMoving(false);
              }}
            >
              {Array.from({ length: total }, (_, i) => (
                <option key={i} value={i}>
                  {i + 1} de {total}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {open && (
        <div className="block-body" id={panelId}>
          <div className="form-grid">
            {fields.map((f) => (
              <FieldControl
                key={f.key}
                field={f}
                value={
                  f.key === "admin_label"
                    ? blockName(b)
                    : f.key === "background_type"
                      ? background
                      : b.content[f.key]
                }
                options={options}
                onChange={(v) =>
                  onChange({
                    ...b,
                    content: { ...b.content, [f.key]: String(v) },
                  })
                }
              />
            ))}
          </div>
          <details className="translation-fields">
            <summary>English · Traducción del bloque</summary>
            <p>
              Si un campo queda vacío, se usa la traducción incluida o el texto
              original. Los enlaces y el diseño se comparten.
            </p>
            <div className="form-grid">
              {fields
                .filter((f) =>
                  [
                    "title",
                    "subtitle",
                    "body",
                    "eyebrow",
                    "cta_label",
                    "secondary_label",
                    "bottom_label",
                    "alt",
                    "html",
                    "items",
                    "labels",
                  ].includes(f.key),
                )
                .map((f) => (
                  <FieldControl
                    key={`${f.key}_en`}
                    field={{
                      ...f,
                      key: `${f.key}_en`,
                      label: `${f.label} · English`,
                    }}
                    value={b.content[`${f.key}_en`] || ""}
                    options={options}
                    onChange={(v) =>
                      onChange({
                        ...b,
                        content: { ...b.content, [`${f.key}_en`]: String(v) },
                      })
                    }
                  />
                ))}
            </div>
          </details>
          {isHero && (
            <div className="hero-editor-settings">
              <label className="overlay-control">
                Overlay: {Math.round((b.styles.overlay ?? 0.45) * 100)}%
                <input
                  aria-label="Overlay (%)"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round((b.styles.overlay ?? 0.45) * 100)}
                  onChange={(event) =>
                    onChange({
                      ...b,
                      styles: {
                        ...b.styles,
                        overlay: Number(event.target.value) / 100,
                      },
                    })
                  }
                />
                <span>Oscurece el fondo para mantener legible el texto.</span>
              </label>
              <FieldControl
                field={{ key: "height", label: "Altura (ej. 100vh)" }}
                value={b.styles.height || "100vh"}
                onChange={(v) =>
                  onChange({ ...b, styles: { ...b.styles, height: String(v) } })
                }
              />
            </div>
          )}
          <details>
            <summary>Diseño y visibilidad</summary>
            <div className="form-grid">
              {(
                [
                  { key: "background", label: "Color de fondo", type: "color" },
                  { key: "color", label: "Color de texto", type: "color" },
                  {
                    key: "alignment",
                    label: "Alineación",
                    type: "select",
                    options: ["left", "center", "right"],
                  },
                  {
                    key: "padding",
                    label: "Espacio vertical (px)",
                    type: "number",
                  },
                  {
                    key: "overlay",
                    label: "Oscurecimiento (0 a 1)",
                    type: "number",
                  },
                  { key: "height", label: "Altura (ej. 100svh)" },
                  {
                    key: "layout",
                    label: "Ancho",
                    type: "select",
                    options: ["wide", "narrow"],
                  },
                ] as Field[]
              )
                .filter(
                  (f) => !isHero || !["overlay", "height"].includes(f.key),
                )
                .map((f) => (
                  <FieldControl
                    key={f.key}
                    field={f}
                    value={b.styles[f.key as keyof Block["styles"]]}
                    onChange={(v) =>
                      onChange({ ...b, styles: { ...b.styles, [f.key]: v } })
                    }
                  />
                ))}
              <FieldControl
                field={{
                  key: "starts_at",
                  label: "Visible desde",
                  type: "datetime",
                }}
                value={b.starts_at}
                onChange={(v) => onChange({ ...b, starts_at: String(v) })}
              />
              <FieldControl
                field={{
                  key: "ends_at",
                  label: "Visible hasta",
                  type: "datetime",
                }}
                value={b.ends_at}
                onChange={(v) => onChange({ ...b, ends_at: String(v) })}
              />
            </div>
          </details>
        </div>
      )}
    </article>
  );
}
