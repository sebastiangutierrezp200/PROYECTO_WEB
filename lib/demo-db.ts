import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { demoData, defaultTheme } from "@/lib/demo";
import type { RecordData } from "@/types/cms";

export const DEMO_ADMIN_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_ADMIN_COOKIE = "leymar_studio_session";
export const DEMO_ADMIN_TOKEN = "leymar_super_admin_v1";

type TableMap = Record<string, RecordData[]>;

type GlobalCmsState = {
  __leymarCmsStore?: TableMap;
  __leymarSignedUploads?: Map<string, { mime: string; size: number }>;
  __leymarMemoryBlobs?: Map<string, { buffer: Buffer; mime: string }>;
};

const gState = globalThis as unknown as GlobalCmsState;
const signedUploads =
  gState.__leymarSignedUploads ||
  (gState.__leymarSignedUploads = new Map<
    string,
    { mime: string; size: number }
  >());
const memoryBlobs =
  gState.__leymarMemoryBlobs ||
  (gState.__leymarMemoryBlobs = new Map<
    string,
    { buffer: Buffer; mime: string }
  >());

function getBlobToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN || undefined;
}

function getBlobBaseUrl(): string | null {
  if (process.env.BLOB_BASE_URL) {
    return process.env.BLOB_BASE_URL.replace(/\/+$/, "");
  }
  if (process.env.NEXT_PUBLIC_BLOB_BASE_URL) {
    return process.env.NEXT_PUBLIC_BLOB_BASE_URL.replace(/\/+$/, "");
  }
  const token = getBlobToken();
  // Vercel Blob RW tokens follow the format: vercel_blob_rw_<storeId>_<secret>
  const match = token?.match(/^vercel_blob_rw_([a-zA-Z0-9]+)_/);
  if (match?.[1]) {
    return `https://${match[1].toLowerCase()}.public.blob.vercel-storage.com`;
  }
  return null;
}

export function getRemoteStoreUrl(): string | null {
  const base = getBlobBaseUrl();
  return base ? `${base}/state/cms-store.json` : null;
}

function getStoreFilePaths(): string[] {
  const paths: string[] = [];
  if (!process.env.VERCEL) {
    paths.push(path.join(process.cwd(), ".cms-data", "store.json"));
  }
  paths.push(path.join(os.tmpdir(), "leymar-cms-store.json"));
  return paths;
}

function loadStoreFromDisk(): TableMap | null {
  for (const filePath of getStoreFilePaths()) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw) as TableMap;
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.pages)) {
          return parsed;
        }
      }
    } catch {
      // Ignore read errors and fall back
    }
  }
  return null;
}

function persistStoreToDisk(store: TableMap) {
  const serialized = JSON.stringify(store, null, 2);
  for (const filePath of getStoreFilePaths()) {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, serialized, "utf8");
      return;
    } catch {
      // Try next writable location (/tmp on Vercel)
    }
  }
}

let lastSyncTimestamp = 0;
let inFlightSync: Promise<TableMap> | null = null;
const SYNC_TTL_MS = 15_000;

export function invalidateSyncCache(): void {
  lastSyncTimestamp = 0;
}

export async function persistStore(store: TableMap): Promise<void> {
  gState.__leymarCmsStore = store;
  lastSyncTimestamp = Date.now();
  persistStoreToDisk(store);
  const token = getBlobToken();
  if (token) {
    try {
      const { put } = await import("@vercel/blob");
      await put("state/cms-store.json", JSON.stringify(store), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        token,
      });
    } catch (e) {
      console.warn("No se pudo sincronizar el estado del CMS con Vercel Blob:", e);
    }
  }
}

export async function syncRemoteStore(): Promise<TableMap> {
  const store = getStore();
  const remoteUrl = getRemoteStoreUrl();
  if (!remoteUrl) {
    return store;
  }
  const now = Date.now();
  if (now - lastSyncTimestamp < SYNC_TTL_MS) {
    return store;
  }
  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = (async () => {
    try {
      const res = await fetch(remoteUrl, {
        next: { revalidate: 60, tags: ["cms-store"] },
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const remote = (await res.json()) as TableMap;
        if (remote && typeof remote === "object" && Array.isArray(remote.pages)) {
          gState.__leymarCmsStore = remote;
          lastSyncTimestamp = Date.now();
          persistStoreToDisk(remote);
          return remote;
        }
      }
    } catch {
      // Keep local store if network fails or times out
    } finally {
      inFlightSync = null;
    }
    lastSyncTimestamp = Date.now();
    return store;
  })();

  return inFlightSync;
}

function initTables(): TableMap {
  const gallery = demoData.galleries?.[0] as
    | (RecordData & { items?: RecordData[] })
    | undefined;
  const galleryItemsRaw = (gallery?.items || []) as RecordData[];

  const mediaRows: RecordData[] = galleryItemsRaw.map((item, idx) => ({
    id: String(
      item.id ||
        `41000000-0000-4000-8000-${String(idx + 1).padStart(12, "0")}`,
    ),
    file_name: `leymar-foto-${idx + 1}.jpeg`,
    original_name: String(item.caption || `Fotografía Oficial ${idx + 1}`),
    mime_type: "image/jpeg",
    url: String(item.url),
    storage_path: `images/demo/leymar-foto-${idx + 1}.jpeg`,
    title: String(item.caption || `Fotografía Oficial ${idx + 1}`),
    alt_text: String(item.alt_text || item.caption || "LEYMAR"),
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
    status: r.status || "published",
    created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
  }));

  const tracks: RecordData[] = [];
  for (const rel of releases as (RecordData & { tracks?: RecordData[] })[]) {
    for (const t of rel.tracks || []) {
      tracks.push({
        ...t,
        release_id: rel.id,
        status: t.status || "published",
        created_at: rel.created_at,
      });
    }
  }

  return {
    pages: (demoData.pages || []).map((p, idx) => ({
      ...p,
      status: p.status || "published",
      created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
    })),
    releases,
    tracks,
    videos: (demoData.videos || []).map((v, idx) => ({
      ...v,
      status: v.status || "published",
      created_at: new Date(Date.now() - idx * 86400_000).toISOString(),
    })),
    events: (demoData.events || []).map((e) => ({
      ...e,
      status: e.status || "published",
    })),
    galleries: (demoData.galleries || []).map((g) => ({
      ...g,
      status: g.status || "published",
      created_at: new Date().toISOString(),
    })),
    gallery_items: galleryItems,
    media: mediaRows,
    press_items: [...(demoData.press_items || [])],
    testimonials: [...(demoData.testimonials || [])],
    social_links: [...(demoData.social_links || [])],
    navigation_items: (demoData.navigation_items || []).map((n) => ({
      ...n,
      menu_id: n.menu_id || "60000000-0000-4000-8000-000000000001",
    })),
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
          "Hola LEYMAR, nos encantaría contar contigo para nuestro próximo festival internacional de salsa.",
        status: "new",
        created_at: new Date().toISOString(),
      },
    ],
    newsletter_subscribers: [],
    profiles: [
      {
        id: DEMO_ADMIN_ID,
        display_name: "LEYMAR · Super Admin",
        avatar_url: "/brand/leymar-portrait.png",
        role: "super_admin",
        created_at: new Date().toISOString(),
      },
    ],
    page_revisions: [],
    activity_logs: [],
  };
}

export function getStore(): TableMap {
  if (
    gState.__leymarCmsStore?.contact_messages?.some(
      (m) => m.email === "cliente@leymar.com",
    )
  ) {
    gState.__leymarCmsStore = undefined;
  }
  if (!gState.__leymarCmsStore) {
    const fromDisk = loadStoreFromDisk();
    gState.__leymarCmsStore = fromDisk || initTables();
  }
  return gState.__leymarCmsStore;
}

function isRecordPublished(r: RecordData, nowMs: number): boolean {
  const st = String(r.status || "published");
  if (st === "published") return true;
  if (st === "scheduled" && r.scheduled_at) {
    const due = new Date(String(r.scheduled_at)).getTime();
    if (!Number.isNaN(due) && due <= nowMs) return true;
  }
  return false;
}

export function getPublicContentFromStore(): Record<string, RecordData[]> {
  const store = getStore();
  const nowMs = Date.now();

  const publishedPages = (store.pages || []).filter((p) =>
    isRecordPublished(p, nowMs),
  );

  const allTracks = (store.tracks || []).filter(
    (t) => t.status !== "draft" && t.status !== "archived",
  );

  const publishedReleasesRaw = (store.releases || [])
    .filter((r) => isRecordPublished(r, nowMs))
    .sort((a, b) => Number(a.position ?? 99) - Number(b.position ?? 99));

  const publishedReleases: RecordData[] = publishedReleasesRaw.map((rel) => {
    const relTracks = allTracks
      .filter((t) => String(t.release_id) === String(rel.id))
      .sort(
        (a, b) => Number(a.track_number ?? 1) - Number(b.track_number ?? 1),
      );
    return {
      ...rel,
      tracks: relTracks,
    };
  });

  // Also ensure any published track whose release_id is missing (not belonging to a draft/unpublished release) is still playable
  const draftReleaseIds = new Set(
    (store.releases || [])
      .filter((r) => !isRecordPublished(r, nowMs))
      .map((r) => String(r.id)),
  );
  const attachedTrackIds = new Set(
    publishedReleases.flatMap((r) =>
      ((r.tracks as RecordData[]) || []).map((t) => String(t.id)),
    ),
  );
  const orphanTracks = allTracks.filter(
    (t) =>
      !attachedTrackIds.has(String(t.id)) &&
      !draftReleaseIds.has(String(t.release_id || "")),
  );
  if (orphanTracks.length > 0) {
    if (publishedReleases.length > 0) {
      publishedReleases[0] = {
        ...publishedReleases[0],
        tracks: [
          ...((publishedReleases[0].tracks as RecordData[]) || []),
          ...orphanTracks,
        ],
      };
    } else {
      publishedReleases.push({
        id: "20000000-0000-4000-8000-000000000099",
        title: String(orphanTracks[0].title || "Lanzamiento Oficial"),
        slug: "sencillos-oficiales",
        release_type: "single",
        cover_url:
          "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
        status: "published",
        featured: true,
        tracks: orphanTracks,
      });
    }
  }

  const publishedVideos = (store.videos || [])
    .filter((v) => isRecordPublished(v, nowMs))
    .sort((a, b) => {
      if (Boolean(b.featured) !== Boolean(a.featured)) {
        return b.featured ? 1 : -1;
      }
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });

  const publishedEvents = (store.events || [])
    .filter((e) => isRecordPublished(e, nowMs))
    .sort((a, b) =>
      String(a.start_at || "").localeCompare(String(b.start_at || "")),
    );

  const mediaMap = new Map<string, RecordData>();
  for (const m of store.media || []) {
    mediaMap.set(String(m.id), m);
  }

  const publishedGalleries = (store.galleries || [])
    .filter((g) => isRecordPublished(g, nowMs))
    .map((gal) => {
      const gItems = (store.gallery_items || [])
        .filter((gi) => String(gi.gallery_id) === String(gal.id))
        .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));

      const hydratedItems: RecordData[] = [];
      for (const gi of gItems) {
        const med = mediaMap.get(String(gi.media_id));
        // Only include media that is published and explicitly marked in gallery
        if (
          med &&
          med.url &&
          med.in_gallery !== false &&
          med.status !== "draft" &&
          med.status !== "archived"
        ) {
          hydratedItems.push({
            id: String(med.id),
            url: String(med.url),
            caption: String(gi.caption || med.caption || med.title || ""),
            alt_text: String(
              med.alt_text || gi.caption || med.caption || med.title || "LEYMAR",
            ),
            position: Number(gi.position ?? hydratedItems.length + 1),
          });
        }
      }

      const activeCover =
        hydratedItems.length > 0
          ? gal.cover_url &&
            hydratedItems.some((item) => item.url === gal.cover_url)
            ? gal.cover_url
            : hydratedItems[0]?.url
          : null;

      return {
        ...gal,
        cover_url: activeCover,
        items: hydratedItems,
      };
    });

  const publishedPress = (store.press_items || []).filter((p) =>
    isRecordPublished(p, nowMs),
  );

  const publishedTestimonials = (store.testimonials || [])
    .filter((t) => isRecordPublished(t, nowMs))
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));

  const activeSocials = (store.social_links || [])
    .filter((s) => s.enabled !== false)
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));

  const menuLocations = new Map<string, string>();
  for (const m of store.navigation_menus || []) {
    menuLocations.set(String(m.id), String(m.location || "header"));
  }

  const activeNav = (store.navigation_items || [])
    .filter((n) => n.enabled !== false)
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
    .map((n) => ({
      ...n,
      location: String(
        n.location || menuLocations.get(String(n.menu_id)) || "header",
      ),
    }));

  const activeThemes = (store.theme_settings || []).filter(
    (t) => t.is_active !== false,
  );
  const publicSettings = (store.site_settings || []).filter(
    (s) => s.is_public !== false,
  );
  const activeRedirects = (store.redirects || []).filter(
    (r) => r.enabled !== false,
  );

  return {
    pages: publishedPages,
    releases: publishedReleases,
    videos: publishedVideos,
    events: publishedEvents,
    galleries: publishedGalleries,
    press_items: publishedPress,
    testimonials: publishedTestimonials,
    social_links: activeSocials,
    navigation_items: activeNav,
    theme_settings: activeThemes,
    site_settings: publicSettings,
    redirects: activeRedirects,
  };
}

export function rememberSignedUpload(pathKey: string, mime: string, size: number) {
  signedUploads.set(pathKey, { mime, size });
}

export function saveUploadedBlob(
  bucket: string,
  objectPath: string,
  buffer: Buffer,
  mime: string,
): { url: string; size: number } {
  const safeRelPath = `${bucket}/${objectPath}`.replace(/\.\./g, "");
  memoryBlobs.set(safeRelPath, { buffer, mime });
  signedUploads.set(objectPath, { mime, size: buffer.byteLength });

  // Try saving to public/uploads locally so static serving also works
  if (!process.env.VERCEL) {
    try {
      const publicTarget = path.join(
        process.cwd(),
        "public",
        "uploads",
        ...safeRelPath.split("/"),
      );
      fs.mkdirSync(path.dirname(publicTarget), { recursive: true });
      fs.writeFileSync(publicTarget, buffer);
    } catch {
      // Fallback to tmp
    }
  }

  // Always save to os.tmpdir() for serverless durability
  try {
    const tmpTarget = path.join(
      os.tmpdir(),
      "leymar-uploads",
      ...safeRelPath.split("/"),
    );
    fs.mkdirSync(path.dirname(tmpTarget), { recursive: true });
    fs.writeFileSync(tmpTarget, buffer);
  } catch {
    // In-memory map still holds it
  }

  return {
    url: `/api/media?file=${encodeURIComponent(safeRelPath)}`,
    size: buffer.byteLength,
  };
}

export async function saveUploadedBlobAsync(
  bucket: string,
  objectPath: string,
  buffer: Buffer,
  mime: string,
): Promise<{ url: string; size: number }> {
  const safeRelPath = `${bucket}/${objectPath}`.replace(/\.\./g, "");
  memoryBlobs.set(safeRelPath, { buffer, mime });
  signedUploads.set(objectPath, { mime, size: buffer.byteLength });

  const token = getBlobToken();
  if (token) {
    try {
      const { put } = await import("@vercel/blob");
      const cleanPath = `media/${safeRelPath}`;
      const blob = await put(cleanPath, buffer, {
        access: "public",
        contentType: mime,
        addRandomSuffix: false,
        allowOverwrite: true,
        token,
      });
      return {
        url: blob.url,
        size: buffer.byteLength,
      };
    } catch (e) {
      console.warn("Vercel Blob upload failed, falling back to local storage:", e);
    }
  }

  return saveUploadedBlob(bucket, objectPath, buffer, mime);
}

export async function readUploadedBlobAsync(
  safeRelPath: string,
): Promise<{ buffer: Buffer; mime: string } | null> {
  const local = readUploadedBlob(safeRelPath);
  if (local) return local;

  const clean = safeRelPath.replace(/\.\./g, "");
  const baseUrl = getBlobBaseUrl();
  if (baseUrl) {
    try {
      const res = await fetch(`${baseUrl}/media/${clean}`, {
        cache: "force-cache",
      });
      if (res.ok) {
        const buffer = Buffer.from(await res.arrayBuffer());
        const mime = res.headers.get("content-type") || "application/octet-stream";
        memoryBlobs.set(clean, { buffer, mime });
        return { buffer, mime };
      }
    } catch {
      // Ignore network error and fall back
    }
  }
  return null;
}

export function readUploadedBlob(
  safeRelPath: string,
): { buffer: Buffer; mime: string } | null {
  const clean = safeRelPath.replace(/\.\./g, "");
  const mem = memoryBlobs.get(clean);
  if (mem) return mem;

  const ext = path.extname(clean).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".pdf": "application/pdf",
  };
  const mime = mimeMap[ext] || "application/octet-stream";

  const candidates = [
    path.join(os.tmpdir(), "leymar-uploads", ...clean.split("/")),
    path.join(process.cwd(), "public", "uploads", ...clean.split("/")),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const buffer = fs.readFileSync(candidate);
        return { buffer, mime };
      }
    } catch {
      // Continue
    }
  }
  return null;
}

export function submitPublicFormToStore(
  kind: "contact" | "newsletter",
  data: RecordData,
) {
  const store = getStore();
  if (kind === "contact") {
    store.contact_messages = store.contact_messages || [];
    store.contact_messages.unshift({
      id: crypto.randomUUID(),
      name: String(data.name || ""),
      email: String(data.email || "").toLowerCase(),
      phone: String(data.phone || ""),
      subject: String(data.subject || "Mensaje desde la web"),
      message: String(data.message || ""),
      status: "new",
      created_at: new Date().toISOString(),
    });
  } else {
    store.newsletter_subscribers = store.newsletter_subscribers || [];
    const email = String(data.email || "").toLowerCase();
    const exists = store.newsletter_subscribers.some(
      (s) => String(s.email || "").toLowerCase() === email,
    );
    if (!exists) {
      store.newsletter_subscribers.unshift({
        id: crypto.randomUUID(),
        email,
        name: String(data.name || ""),
        source: "website",
        status: "subscribed",
        created_at: new Date().toISOString(),
      });
    }
  }
  persistStoreToDisk(store);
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
          persistStoreToDisk(store);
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
          await persistStore(store);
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
        return { data: getPublicContentFromStore(), error: null };
      }
      if (fnName === "cms_write" && args) {
        const table = String(args.p_table || "");
        const mode = String(args.p_mode || "save");
        const data = (args.p_data || {}) as RecordData;
        store[table] = store[table] || [];

        if (mode === "delete") {
          const targetId = String(data.id || "");
          if (table === "media") {
            const mediaRec = store.media?.find((r) => String(r.id) === targetId);
            store.gallery_items = (store.gallery_items || []).filter(
              (gi) => String(gi.media_id) !== targetId,
            );
            if (mediaRec?.url) {
              store.videos = (store.videos || []).filter(
                (v) => String(v.video_url) !== String(mediaRec.url),
              );
              store.tracks = (store.tracks || []).filter(
                (t) => String(t.audio_preview_url) !== String(mediaRec.url),
              );
            }
          } else if (table === "releases") {
            store.tracks = (store.tracks || []).filter(
              (t) => String(t.release_id) !== targetId,
            );
          } else if (table === "galleries") {
            store.gallery_items = (store.gallery_items || []).filter(
              (gi) => String(gi.gallery_id) !== targetId,
            );
          }
          store[table] = store[table].filter((r) => String(r.id) !== targetId);
          await persistStore(store);
          return { data: targetId, error: null };
        }

        const targetId = String(data.id || crypto.randomUUID());
        const idx = store[table].findIndex((r) => String(r.id) === targetId);
        const existingStatus = idx >= 0 ? store[table][idx].status : undefined;

        let status = data.status ?? existingStatus ?? "published";
        if (mode === "publish") status = "published";
        else if (mode === "schedule") status = "scheduled";
        else if (mode === "unpublish") status = "draft";
        else if (mode === "archive") status = "archived";

        const record: RecordData = {
          ...(idx >= 0 ? store[table][idx] : {}),
          ...data,
          id: targetId,
          status,
          updated_at: new Date().toISOString(),
          created_at:
            idx >= 0
              ? store[table][idx].created_at
              : new Date().toISOString(),
        };

        if (idx >= 0) store[table][idx] = record;
        else store[table].unshift(record);

        if (table === "pages") {
          store.page_revisions = store.page_revisions || [];
          store.page_revisions.unshift({
            id: crypto.randomUUID(),
            page_id: targetId,
            snapshot: record,
            created_by: DEMO_ADMIN_ID,
            created_at: new Date().toISOString(),
          });
        }

        await persistStore(store);
        return { data: targetId, error: null };
      }
      return { data: null, error: null };
    },
    storage: {
      from(bucket: string) {
        return {
          async createSignedUploadUrl(objectPath: string) {
            return {
              data: {
                signedUrl: `/api/media?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(objectPath)}`,
                token: "demo-upload-token",
                path: objectPath,
              },
              error: null,
            };
          },
          async info(objectPath: string) {
            const meta = signedUploads.get(objectPath) || {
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
          getPublicUrl(objectPath: string) {
            const safeRel = `${bucket}/${objectPath}`.replace(/\.\./g, "");
            const baseUrl = getBlobBaseUrl();
            if (baseUrl) {
              return {
                data: {
                  publicUrl: `${baseUrl}/media/${safeRel}`,
                },
              };
            }
            return {
              data: {
                publicUrl: `/api/media?file=${encodeURIComponent(safeRel)}`,
              },
            };
          },
          async remove(paths: string[]) {
            const token = getBlobToken();
            const baseUrl = getBlobBaseUrl();
            for (const p of paths) {
              const safeRel = `${bucket}/${p}`.replace(/\.\./g, "");
              memoryBlobs.delete(safeRel);
              if (token && baseUrl) {
                try {
                  const { del } = await import("@vercel/blob");
                  await del(`${baseUrl}/media/${safeRel}`, { token });
                } catch {
                  // Ignore if blob doesn't exist in Vercel Blob
                }
              }
              try {
                const pub = path.join(
                  process.cwd(),
                  "public",
                  "uploads",
                  ...safeRel.split("/")
                );
                if (fs.existsSync(pub)) fs.unlinkSync(pub);
              } catch {
                // ignore
              }
              try {
                const tmp = path.join(
                  os.tmpdir(),
                  "leymar-uploads",
                  ...safeRel.split("/")
                );
                if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
              } catch {
                // ignore
              }
            }
            return { data: [], error: null };
          },
        };
      },
    },
  };
}
