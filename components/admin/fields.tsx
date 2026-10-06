"use client";
import dynamic from "next/dynamic";
import { useState, useId } from "react";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { str } from "@/lib/utils";
import type { Field, RecordData } from "@/types/cms";
const RichEditor = dynamic(() => import("@/components/editor/rich-editor"), {
  ssr: false,
  loading: () => <p>Cargando editor…</p>,
});
export function FieldControl({
  field,
  value,
  onChange,
  options = {},
  disabled = false,
}: {
  field: Field;
  value: unknown;
  onChange: (v: unknown) => void;
  options?: Record<string, RecordData[]>;
  disabled?: boolean;
}) {
  const [picker, setPicker] = useState(false);
  const id = useId();
  const type = field.type;
  if (type === "boolean")
    return (
      <label className="check-label">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        {field.label}
      </label>
    );
  if (type === "rich")
    return (
      <div className="field">
        <span className="field-label">{field.label}</span>
        <RichEditor value={str(value)} onChange={onChange} />
      </div>
    );
  let input;
  if (type === "select" || type === "relation")
    input = (
      <select
        id={id}
        className="input"
        value={str(value)}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Seleccionar…</option>
        {type === "select"
          ? field.options?.map((o) => (
              <option key={o} value={o}>
                {field.optionLabels?.[o] || o}
              </option>
            ))
          : (options[field.relation || ""] || []).map((o) => (
              <option value={o.id} key={o.id}>
                {str(o.title || o.name || o.label || o.original_name || o.id)}
              </option>
            ))}
      </select>
    );
  else if (type === "textarea")
    input = (
      <Textarea
        id={id}
        rows={4}
        value={str(value)}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    );
  else
    input = (
      <Input
        id={id}
        type={
          type === "number"
            ? "number"
            : type === "datetime"
              ? "datetime-local"
              : type === "date"
                ? "date"
                : type === "color"
                  ? "color"
                  : "text"
        }
        step={type === "number" ? "any" : undefined}
        value={
          type === "datetime" && value ? localDateValue(str(value)) : str(value)
        }
        onChange={(e) =>
          onChange(
            type === "number"
              ? e.target.value === ""
                ? null
                : Number(e.target.value)
              : type === "datetime"
                ? e.target.value
                  ? new Date(e.target.value).toISOString()
                  : ""
                : e.target.value,
          )
        }
        disabled={disabled}
      />
    );
  const media = ["image", "video", "audio"].includes(type || "");
  const records = (options.media || []).filter((m) =>
    str(m.mime_type).startsWith(
      type === "image" ? "image/" : type === "video" ? "video/" : "audio/",
    ),
  );
  return (
    <div className="field">
      <label htmlFor={id}>
        {field.label}
        {field.required ? " *" : ""}
      </label>
      <div className={media ? "media-field" : ""}>
        {input}
        {media && !disabled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPicker(true)}
          >
            {field.pickerLabel || "Biblioteca"}
          </Button>
        )}
      </div>
      {media && (
        <Modal
          open={picker}
          onOpenChange={setPicker}
          title={`Elegir ${field.label.toLowerCase()}`}
        >
          <div className="picker-list">
            {records.length ? (
              records.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => {
                    onChange(m.url);
                    setPicker(false);
                  }}
                >
                  {str(m.title || m.original_name)}
                </button>
              ))
            ) : (
              <p>
                Aún no hay archivos. Sube el archivo desde Media y vuelve a
                abrir el editor.
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
function localDateValue(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
