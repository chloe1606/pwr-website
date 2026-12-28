// Only recognised addresses become iframes, so a pasted link can never embed an arbitrary website.
function parseUrl(value: string): URL | null {
  if (!URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === "https:" ? url : null;
}

export function videoEmbedUrl(value: string | null | undefined): string | null {
  const url = parseUrl(value?.trim() ?? "");
  if (!url) return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let youtubeId: string | null | undefined;
  if (host === "youtu.be") youtubeId = parts[0];
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtubeId = parts[0] === "watch" ? url.searchParams.get("v")
      : ["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : null;
  }
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const [id, hash] = parts[0] === "video" ? [parts[1], url.searchParams.get("h")] : [parts[0], parts[1] ?? url.searchParams.get("h")];
    if (/^\d+$/.test(id ?? "") && (!hash || /^[\da-f]+$/i.test(hash))) {
      return `https://player.vimeo.com/video/${id}?dnt=1${hash ? `&h=${hash}` : ""}`;
    }
  }
  return null;
}

export function calendarId(value: string | null | undefined): string | null {
  const text = value?.trim() ?? "";
  let id: string | null = text;
  if (/^https?:/i.test(text)) {
    const url = parseUrl(text);
    if (url?.hostname !== "calendar.google.com") return null;
    const feed = url.pathname.match(/^\/calendar\/ical\/([^/]+)\/public\//)?.[1];
    if (feed && !/^(?:[^%]|%[\da-f]{2})+$/i.test(feed)) return null;
    id = feed ? decodeURIComponent(feed) : url.searchParams.get("src");
  }
  return id && /^[^\s@/?&#]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(id) ? id : null;
}

export function calendarEmbedUrl(value: string | null | undefined, view?: string | null): string | null {
  const id = calendarId(value);
  if (!id) return null;
  const params = new URLSearchParams({ src: id, ctz: "Europe/London", mode: view === "month" ? "MONTH" : "AGENDA", wkst: "2", showPrint: "0" });
  return `https://calendar.google.com/calendar/embed?${params}`;
}

export function mapEmbedUrl(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export function mapSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
