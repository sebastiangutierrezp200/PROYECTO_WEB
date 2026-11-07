import { demoData, defaultTheme } from "@/lib/demo";
import type { RecordData } from "@/types/cms";

export const DEMO_ADMIN_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_ADMIN_COOKIE = "leymar_studio_session";
export const DEMO_ADMIN_TOKEN = "leymar_super_admin_v1";

type TableMap = Record<string, RecordData[]>;

let memoryTables: TableMap | null = null;
const signedUploads = new Map<string, { mime: string; size: number }>();

function initTables(): TableMap {
  const gallery = demoData.galleries?.[0] as
    | (RecordData & { items?: RecordData[] })
    | undefined;
  const galleryItemsRaw = (gallery?.items || []) as RecordData[];

  const mediaRows: RecordData[] = galleryItemsRaw.map((item, idx) => ({
    id: String(item.id || `41000000-0000-4000-8000-${String(idx + 1).padStart(12, "0")}`),
    file_name: `leymar-foto-${idx + 1}.jpeg`,
    original_name: String(item.caption || `Fotografía Oficial ${idx + 1}`),
    mime_type: "image/jpeg",
    url: String(item.url),
    storage_path: `images/demo/leymar-foto-${idx + 1}.jpeg`,
    title: String(item.caption || `Fotografía Oficial ${idx + 1}`),
    alt_text: String(item.alt_text || item.caption || "Leymar"),
    caption: String(item.caption || ""),
    file_size: 420000,
    created_at: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));

  const galleryItems: RecordData[] = galleryItemsRaw.map((item, idx) => ({
    id: `42000000-0000-4000-8000-${String(idx + 1).padStart(12, "0")}`,
    gallery_id: String(gallery?.id || "40000000-0000-4000-8000-000000000001"),
    media_id: String(item.id),
    position: Number(item.position ?? idx + 1),
    caption: String(item.caption || ""),
    created_at: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));

  const releases = (demoData.releases || []).map((r, idx) => ({
    ...r,
    created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
  }));

  const tracks: RecordData[] = [];
  for (const rel of releases as (RecordData & { tracks?: RecordData[] })[]) {
    for (const t of rel.tracks || []) {
      tracks.push({
        ...t,
        release_id: rel.id,
        created_at: rel.created_at,
      });
    }
  }

  return {
    pages: (demoData.pages || []).map((p, idx) => ({
      ...p,
      created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
    })),
    releases,
    tracks,
    videos: (demoData.videos || []).map((v, idx) => ({
      ...v,
      created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
    })),
    events: (demoData.events || []).map((e) => ({ ...e })),
    galleries: (demoData.galleries || []).map((g) => ({
      ...g,
      created_at: new Date().toISOString(),
    })),
    gallery_items: galleryItems,
    media: mediaRows,
    press_items: [...(demoData.press_items || [])],
    testimonials: [...(demoData.testimonials || [])],
    social_links: [...(demoData.social_links || [])],
    navigation_items: [...(demoData.navigation_items || [])],
    navigation_menus: [
      {
        id: "60000000-0000-4000-8000-000000000001",
        name: "Menú Principal",
        location: "header",
        created_at: new Date().toISOString(),
      },
    ],
    redirects: [...(demoData.redirects || [])],
    theme_settings: [
      {
        id: "50000000-0000-4000-8000-000000000001",
        name: "LEYMAR",
        tokens: defaultTheme,
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ],
    site_settings: [...(demoData.site_settings || [])],
    contact_messages: [
      {
        id: "70000000-0000-4000-8000-000000000001",
        name: "Producciones Salsa Viva",
        email: "booking@salsaviva.co",
        phone: "+57 300 123 4567",
        subject: "Contratación / Show en Vivo",
        message:
          "Hola Leymar, nos encantaría contar contigo para nuestro próximo festival internacional de salsa.",
        status: "new",
        created_at: new Date().toISOString(),
      },
    ],
    newsletter_subscribers: [],
    profiles: [
      {
        id: DEMO_ADMIN_ID,
        display_name: "Leymar · Super Admin",
        avatar_url: "/brand/leymar-portrait.png",
        role: "super_admin",
        created_at: new Date().toISOString(),
      },
    ],
    page_revisions: [],
    activity_logs: [],
  };
}

function getStore(): TableMap {
  if (!memoryTables) {
    memoryTables = initTables();
  }
  return memoryTables;
}

export function rememberSignedUpload(path: string, mime: string, size: number) {
  signedUploads.set(path, { mime, size });
}

export function createDemoDb(): any {
  const store = getStore();

  return {
    auth: {
      getUser: async () => ({
        data: {
          user: {
            id: DEMO_ADMIN_ID,
            email: "admin@leymar.com",
          },
        },
        error: null,
      }),
      updateUser: async () => ({ data: {}, error: null }),
      signOut: async () => ({ error: null }),
    },
    from(table: string) {
      let rows = [...(store[table] || [])];
      let isHeadCount = false;

      const enrichRow = (row: RecordData): RecordData => {
        if (table === "gallery_items") {
          const gal = (store.galleries || []).find(
            (g) => g.id === row.gallery_id,
          );
          const med = (store.media || []).find((m) => m.id === row.media_id);
          return {
            ...row,
            galleries: gal || null,
            media: med || null,
          };
        }
        return row;
      };

      const builder: any = {
        select(_columns = "*", opts?: { count?: string; head?: boolean }) {
          if (opts?.head) isHeadCount = true;
          return builder;
        },
        eq(col: string, val: unknown) {
          rows = rows.filter((r) => String(r[col]) === String(val));
          return builder;
        },
        order(col: string, opts?: { ascending?: boolean }) {
          const asc = opts?.ascending ?? true;
          rows.sort((a, b) => {
            const va = String(a[col] ?? "");
            const vb = String(b[col] ?? "");
            return asc ? va.localeCompare(vb) : vb.localeCompare(va);
          });
          return builder;
        },
        limit(n: number) {
          rows = rows.slice(0, n);
          return builder;
        },
        async maybeSingle() {
          const first = rows[0] ? enrichRow(rows[0]) : null;
          return { data: first, error: null };
        },
        async single() {
          const first = rows[0] ? enrichRow(rows[0]) : null;
          return {
            data: first,
            error: first ? null : { message: "Registro no encontrado" },
          };
        },
        async insert(payload: RecordData | RecordData[]) {
          const list = Array.isArray(payload) ? payload : [payload];
          store[table] = store[table] || [];
          for (const item of list) {
            store[table].unshift({
              id: String(item.id || crypto.randomUUID()),
              created_at: new Date().toISOString(),
              ...item,
            });
          }
          return { data: list, error: null };
        },
        async upsert(payload: RecordData) {
          store[table] = store[table] || [];
          const id = String(payload.id || crypto.randomUUID());
          const idx = store[table].findIndex((r) => String(r.id) === id);
          const next = {
            ...(idx >= 0 ? store[table][idx] : {}),
            ...payload,
            id,
          };
          if (idx >= 0) store[table][idx] = next;
          else store[table].unshift(next);
          return { data: next, error: null };
        },
        then(
          onfulfilled?: (value: any) => any,
          onrejected?: (reason: any) => any,
        ) {
          const enriched = rows.map(enrichRow);
          const result = isHeadCount
            ? { data: null, count: enriched.length, error: null }
            : { data: enriched, count: enriched.length, error: null };
          return Promise.resolve(result).then(onfulfilled, onrejected);
        },
      };
      return builder;
    },
    async rpc(fnName: string, args?: Record<string, any>) {
      if (fnName === "public_content") {
        return { data: demoData, error: null };
      }
      if (fnName === "cms_write" && args) {
        const table = String(args.p_table || "");
        const mode = String(args.p_mode || "save");
        const data = (args.p_data || {}) as RecordData;
        store[table] = store[table] || [];

        if (mode === "delete") {
          const targetId = String(data.id || "");
          store[table] = store[table].filter((r) => String(r.id) !== targetId);
          return { data: targetId, error: null };
        }

        const targetId = String(data.id || crypto.randomUUID());
        const idx = store[table].findIndex((r) => String(r.id) === targetId);
        const status =
          mode === "publish"
            ? "published"
            : mode === "unpublish"
              ? "draft"
              : (data.status ?? (idx >= 0 ? store[table][idx].status : "published"));

        const record: RecordData = {
          ...(idx >= 0 ? store[table][idx] : {}),
          ...data,
          id: targetId,
          status,
          created_at:
            idx >= 0
              ? store[table][idx].created_at
              : new Date().toISOString(),
        };

        if (idx >= 0) store[table][idx] = record;
        else store[table].unshift(record);

        return { data: targetId, error: null };
      }
      return { data: null, error: null };
    },
    storage: {
      from(_bucket: string) {
        return {
          async createSignedUploadUrl(path: string) {
            return {
              data: { signedUrl: `/api/media?path=${encodeURIComponent(path)}`, token: "demo-upload-token", path },
              error: null,
            };
          },
          async info(path: string) {
            const meta = signedUploads.get(path) || {
              mime: "image/jpeg",
              size: 250000,
            };
            return {
              data: {
                size: meta.size,
                contentType: meta.mime,
                metadata: { size: meta.size, mimetype: meta.mime },
              },
              error: null,
            };
          },
          getPublicUrl(_path: string) {
            return {
              data: {
                publicUrl:
                  "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
              },
            };
          },
          async remove(_paths: string[]) {
            return { data: [], error: null };
          },
        };
      },
    },
  };
}
