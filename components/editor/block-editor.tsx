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
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, Eye, EyeOff, GripVertical, Trash2, Plus } from "lucide-react";
import { useState } from "react";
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
        arrayMove(
          value,
          value.findIndex((b) => b.id === active.id),
          value.findIndex((b) => b.id === over.id),
        ),
      );
  };
  return (
    <div className="block-builder">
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
              options={options}
              onChange={(next) =>
                onChange(value.map((item) => (item.id === b.id ? next : item)))
              }
              onDelete={() =>
                onChange(value.filter((item) => item.id !== b.id))
              }
              onCopy={() => {
                const next = [...value];
                next.splice(index + 1, 0, {
                  ...structuredClone(b),
                  id: crypto.randomUUID(),
                });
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
  onChange,
  onDelete,
  onCopy,
  options,
}: {
  block: Block;
  index: number;
  onChange: (b: Block) => void;
  onDelete: () => void;
  onCopy: () => void;
  options: Record<string, RecordData[]>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: b.id });
  const [open, setOpen] = useState(false);
  const fields = [...common];
  if (b.type.startsWith("hero"))
    fields.push(
      { key: "eyebrow", label: "Antetítulo" },
      {
        key: "background_type",
        label: "Tipo de fondo",
        type: "select",
        options: ["gradient", "solid", "image", "video"],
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
      { key: "image", label: "Imagen / poster", type: "image" },
      { key: "alt", label: "Descripción de la imagen" },
    );
  if (["hero_video", "video"].includes(b.type))
    fields.push(
      { key: "video", label: "Video", type: "video" },
      { key: "mobile_video", label: "Video móvil", type: "video" },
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
        >
          <small>{String(index + 1).padStart(2, "0")}</small>
          {blockLabels[b.type]}
          <span>{b.content.title}</span>
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label={b.enabled ? "Ocultar bloque" : "Activar bloque"}
          onClick={() => onChange({ ...b, enabled: !b.enabled })}
        >
          {b.enabled ? <Eye size={17} /> : <EyeOff size={17} />}
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onCopy}
          aria-label="Duplicar bloque"
        >
          <Copy size={17} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onDelete}
          aria-label="Eliminar bloque"
        >
          <Trash2 size={17} />
        </button>
      </div>
      {open && (
        <div className="block-body">
          <div className="form-grid">
            {fields.map((f) => (
              <FieldControl
                key={f.key}
                field={f}
                value={b.content[f.key]}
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
              ).map((f) => (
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
