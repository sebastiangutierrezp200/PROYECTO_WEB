import type { Block } from "@/types/cms";
import { blockLabels } from "@/lib/registry";

export const homeBlockNames: Record<string, string> = {
  hero: "HERO PRINCIPAL",
  announcement: "ANUNCIO",
  latest: "ÚLTIMO LANZAMIENTO",
  intro: "SOBRE LEYMAR",
  marquee: "CINTA MUSICAL",
  music: "MÚSICA",
  video: "VIDEO DESTACADO",
  events: "PRÓXIMOS CONCIERTOS",
  manifesto: "MANIFIESTO",
  gallery: "GALERÍA",
  press: "PRENSA",
  social: "REDES SOCIALES",
  newsletter: "NEWSLETTER",
  contact: "CONTACTO",
};
export function blockName(block: Block) {
  return (
    block.content.admin_label?.trim() ||
    homeBlockNames[block.id] ||
    blockLabels[block.type] ||
    "BLOQUE"
  );
}
export function moveBlock(blocks: Block[], id: string, to: number) {
  const from = blocks.findIndex((block) => block.id === id);
  if (from < 0 || to < 0 || to >= blocks.length || from === to) return blocks;
  const next = [...blocks];
  const [block] = next.splice(from, 1);
  next.splice(to, 0, block);
  return next;
}
export function duplicateBlock(block: Block, id: string): Block {
  return {
    ...structuredClone(block),
    id,
    content: { ...block.content, admin_label: `${blockName(block)} (copia)` },
  };
}
