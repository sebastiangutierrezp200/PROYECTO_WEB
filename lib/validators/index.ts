import { z } from "zod";
import { blockTypes, entities } from "@/lib/registry";
const url = z
  .string()
  .max(2048)
  .refine(
    (s) =>
      !s ||
      /^(https?:\/\/|mailto:|tel:)/i.test(s) ||
      (/^\/(?!\/)/.test(s) && !s.includes("\\")),
    "Usa una URL https o una ruta interna.",
  );
export const blockSchema = z.object({
  id: z.string().min(1).max(100),
  type: z.enum(blockTypes),
  enabled: z.boolean(),
  content: z.record(z.string().max(60), z.string().max(100000)),
  styles: z.object({
    background: z.string().max(100).optional(),
    color: z.string().max(100).optional(),
    alignment: z.enum(["left", "center", "right"]).optional(),
    padding: z.number().min(0).max(300).optional(),
    overlay: z.number().min(0).max(1).optional(),
    layout: z.string().max(40).optional(),
    height: z.string().max(30).optional(),
  }),
  starts_at: z.string().optional(),
  ends_at: z.string().optional(),
});
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(100),
  email: z.email("Escribe un correo válido.").max(254),
  phone: z.string().max(40).optional(),
  subject: z.string().trim().min(2, "Indica el asunto.").max(150),
  message: z
    .string()
    .trim()
    .min(10, "Escribe al menos 10 caracteres.")
    .max(5000),
  website: z.string().max(100).optional(),
  consent: z.literal(true, {
    error: "Necesitamos tu autorización para responder.",
  }),
});
export const newsletterSchema = z.object({
  email: z.email("Escribe un correo válido.").max(254),
  name: z.string().max(100).optional(),
  website: z.string().max(100).optional(),
  consent: z.literal(true, { error: "Autoriza el envío de novedades." }),
});
export function validateEntity(key: string, input: unknown) {
  const entity = entities[key];
  if (!entity) throw new Error("Módulo desconocido.");
  const shape: Record<string, z.ZodType> = {
    id: z.uuid().optional(),
    scheduled_at: z.string().nullable().optional(),
    is_demo: z.boolean().optional(),
  };
  for (const field of entity.fields) {
    let schema: z.ZodType;
    if (field.type === "boolean") schema = z.boolean();
    else if (field.type === "number") schema = z.number().finite().nullable();
    else if (field.type === "relation")
      schema = z.union([z.uuid(), z.literal("")]).nullable();
    else if (["image", "video", "audio", "url"].includes(field.type || ""))
      schema = url.nullable();
    else if (field.type === "select")
      schema = z.union([
        z.enum(field.options as [string, ...string[]]),
        z.literal(""),
        z.null(),
      ]);
    else
      schema = field.required
        ? z.string().trim().min(1, `${field.label} es obligatorio.`).max(100000)
        : z.string().max(100000).nullable();
    shape[field.key] = schema.optional();
  }
  if (key === "pages") shape.sections = z.array(blockSchema).max(100);
  const result = z.object(shape).parse(input);
  for (const f of entity.fields)
    if (f.required && !result[f.key])
      throw new Error(`${f.label} es obligatorio.`);
  const required: Record<string, string[]> = {
    tracks: ["release_id"],
    gallery_items: ["gallery_id", "media_id"],
    navigation: ["menu_id", "label", "url"],
    menus: ["name", "location"],
    social: ["platform", "url"],
    redirects: ["source_path", "destination_path"],
  };
  for (const field of required[key] || [])
    if (!result[field])
      throw new Error(
        `${entity.fields.find((f) => f.key === field)?.label || field} es obligatorio.`,
      );
  return result;
}
