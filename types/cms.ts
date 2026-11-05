export type Role = "super_admin" | "admin" | "editor";
export type Status = "draft" | "scheduled" | "published" | "archived";
export type RecordData = Record<string, unknown> & {
  id?: string;
  title?: string;
  status?: string;
};
export type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "rich"
    | "url"
    | "image"
    | "video"
    | "audio"
    | "date"
    | "datetime"
    | "number"
    | "boolean"
    | "select"
    | "relation"
    | "color";
  options?: string[];
  optionLabels?: Record<string, string>;
  pickerLabel?: string;
  relation?: string;
  required?: boolean;
};
export type Entity = {
  table: string;
  label: string;
  singular: string;
  fields: Field[];
  publishing?: boolean;
  readOnly?: boolean;
  category?:
    | "content"
    | "appearance"
    | "seo"
    | "settings"
    | "users"
    | "messages"
    | "newsletter"
    | "media";
};
export type Block = {
  id: string;
  type: string;
  enabled: boolean;
  content: Record<string, string>;
  styles: {
    background?: string;
    color?: string;
    alignment?: "left" | "center" | "right";
    padding?: number;
    overlay?: number;
    layout?: string;
    height?: string;
  };
  starts_at?: string;
  ends_at?: string;
};
export type PageData = RecordData & {
  title: string;
  slug: string;
  sections: Block[];
};
export type Theme = {
  display_mode: "dark" | "light";
  sidebar_image: string;
  sidebar_image_alt: string;
  sidebar_badge: string;
  sidebar_eyebrow: string;
  sidebar_description: string;
  sidebar_cta_label: string;
  sidebar_cta_url: string;
  sidebar_secondary_label: string;
  sidebar_secondary_url: string;
  primary: string;
  secondary: string;
  background: string;
  light: string;
  accent: string;
  heading_font: string;
  body_font: string;
  base_size: number;
  radius: number;
  spacing: number;
  logo: string;
  alternate_logo: string;
  favicon: string;
  animations: boolean;
  smooth_scroll: boolean;
  cursor: boolean;
  loader: boolean;
  header_sticky: boolean;
  footer_text: string;
  button_style: string;
  hero_video: string;
  hero_mobile_video: string;
  hero_poster: string;
  hero_overlay: number;
  background_style: string;
};
