import { T } from "@/components/site/language";
import { safeUrl } from "@/lib/utils";
export function embedUrl(raw: string) {
  try {
    const u = new URL(raw);
    if (["www.youtube.com", "youtube.com", "youtu.be"].includes(u.hostname)) {
      const id =
        u.hostname === "youtu.be"
          ? u.pathname.slice(1)
          : u.searchParams.get("v") || u.pathname.split("/").pop();
      return id && /^[\w-]{11}$/.test(id)
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : "";
    }
    if (
      u.hostname === "www.youtube-nocookie.com" &&
      /^\/embed\/[\w-]{11}$/.test(u.pathname)
    )
      return u.href;
    if (
      u.hostname === "open.spotify.com" &&
      /^\/(embed\/)?(album|track|playlist)\/[a-zA-Z0-9]+/.test(u.pathname)
    )
      return `https://open.spotify.com${u.pathname.startsWith("/embed/") ? u.pathname : "/embed" + u.pathname}`;
    if (
      u.hostname === "music.apple.com" ||
      u.hostname === "embed.music.apple.com"
    )
      return `https://embed.music.apple.com${u.pathname}`;
    if (["vimeo.com", "player.vimeo.com"].includes(u.hostname)) {
      const id = u.pathname.split("/").pop();
      return /^\d+$/.test(id || "")
        ? `https://player.vimeo.com/video/${id}`
        : "";
    }
  } catch {}
  return "";
}
export function Embed({ url, title }: { url: string; title: string }) {
  const src = embedUrl(url);
  if (!src)
    return safeUrl(url) ? (
      <a
        className="text-link"
        href={safeUrl(url)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <T text={"Abrir"} />
        {title}
      </a>
    ) : null;
  return (
    <iframe
      className={
        src.includes("spotify") || src.includes("apple")
          ? "music-embed"
          : "video-embed"
      }
      src={src}
      title={title}
      loading="lazy"
      allow="encrypted-media; fullscreen; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
      allowFullScreen
    />
  );
}
