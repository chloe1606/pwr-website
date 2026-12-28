import { sectionPages, sectionPagePath } from "./explore/section-pages";

export const EVENTS_ARTICLE_ID = "8ebc0ada-a3cf-4c27-9c00-fa7b28159902";
export const TEN_K_ARTICLE_ID = "e539ab0f-1a0f-461c-8f41-ba19d2408c5b";

const existingPaths = new Set<string>([
  "/", "/weekly-runs", "/beginners", "/join", "/petts-wood-10k", "/events", "/about",
  "/knowledge-base", ...sectionPages.map(({ slug }) => `/explore/${slug}`),
]);

export type ContentLink = {
  kind?: string | null;
  existing?: string | null;
  url?: string | null;
  target?: { _id: string; _type: string; slug?: string | null } | null;
};

export function resolveContentLink(link: ContentLink | null | undefined): string | null {
  if (!link) throw new Error("A published content link is missing.");
  if (link.kind === "existing") {
    if (!link.existing || !existingPaths.has(link.existing)) throw new Error("Unknown existing website page.");
    return link.existing;
  }
  if (link.kind === "external") {
    if (!link.url || !/^https:\/\/[^\s]+$/i.test(link.url) || new URL(link.url).protocol !== "https:") {
      throw new Error("External content links must use a valid HTTPS address.");
    }
    return link.url;
  }
  if (link.kind !== "page") throw new Error("Unknown published content link type.");
  const target = link.target;
  // Published queries cannot resolve draft-only or removed reference targets.
  if (!target || target._id.startsWith("drafts.") || target._id.startsWith("versions.")) return null;
  if (target._type === "homePage") return "/";
  if (target._type === "weeklyRunsPage") return "/weekly-runs";
  if (target._type === "joiningPage") return "/join";
  if (target._type === "beginnersPage") return "/beginners";
  if (target._type === "aboutPage") return "/about";
  if (target._type === "knowledgeBasePage") return "/knowledge-base";
  if (target._type === "sectionPage") {
    const path = sectionPagePath(target._id);
    if (path) return path;
  }
  if (target._type === "article") {
    if (target._id === EVENTS_ARTICLE_ID) return "/events";
    if (target._id === TEN_K_ARTICLE_ID) return "/petts-wood-10k";
    if (target.slug) return `/knowledge-base/${encodeURIComponent(target.slug)}`;
  }
  if (target._type === "sitePage" && target.slug) return `/pages/${encodeURIComponent(target.slug)}`;
  throw new Error(`Published link target "${target._id}" has no supported website address.`);
}
