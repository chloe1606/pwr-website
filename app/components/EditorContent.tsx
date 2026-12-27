import Image from "next/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import type { SitePageQueryResult, PageArticleQueryResult } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";
import { resolveContentLink } from "@/app/content-links";
import { calendarEmbedUrl, mapEmbedUrl, mapSearchUrl, videoEmbedUrl } from "@/app/embed-links";
import { cardColor } from "@/app/card-colors";
import { CardLink } from "./CardLink";

type Body = SitePageQueryResult[number]["body"];
type ImageContent = Extract<Body[number], { _type: "contentImage" }>;
type DownloadContent = Extract<Body[number], { _type: "contentDownload" }>;
type CardsContent = Extract<Body[number], { _type: "contentCards" }>;
type FaqContent = Extract<Body[number], { _type: "contentFaqs" }>;
type SectionContent = Extract<Body[number], { _type: "contentSection" }>;
type TextImageContent = Extract<Body[number], { _type: "contentTextImage" }>;
type HighlightContent = Extract<Body[number], { _type: "contentHighlight" }>;
type MapContent = Extract<Body[number], { _type: "contentMap" }>;
type VideoContent = Extract<Body[number], { _type: "contentVideo" }>;
type CalendarContent = Extract<Body[number], { _type: "contentCalendar" }>;
export type EditorCard = NonNullable<NonNullable<PageArticleQueryResult>["eventSections"]>[number]["cards"][number];

export function ContentImage({ image }: { image: Omit<ImageContent, "_key"> }) {
  const dimensions = image.asset?.metadata?.dimensions;
  if (!image.alt?.trim() || !image.asset?._id || !dimensions?.width || !dimensions.height) {
    throw new Error("A published content image needs an asset, dimensions and alternative text.");
  }
  const ratio = dimensions.width * (1 - (image.crop?.left ?? 0) - (image.crop?.right ?? 0)) /
    (dimensions.height * (1 - (image.crop?.top ?? 0) - (image.crop?.bottom ?? 0)));
  return (
    <figure className="editor-image">
      <Image src={urlFor(image).width(1400).auto("format").url()} alt={image.alt}
        width={1400} height={Math.round(1400 / ratio)} sizes="(max-width: 800px) 90vw, 800px" />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

export function EditorCards({ cards, tone }: { cards: EditorCard[]; tone?: "club" | "external" }) {
  const visible = cards.flatMap((card) => {
    const href = resolveContentLink(card.link);
    return href ? [{ card, href }] : [];
  });
  if (!visible.length) return null;
  return (
    <div className="card-grid event-link-cards">
      {visible.map(({ card, href }, index) => (
        <article className="feature-card" key={card._key} style={{ backgroundColor: tone === "club" ? "#d9e3ce" : tone === "external" ? "#e9dccc" : cardColor(index) }}>
          {card.image && <ContentImage image={card.image} />}
          <h3>{card.title}</h3>
          <p>{card.description}</p>
          <CardLink href={href} title={card.title} label={card.linkText} />
        </article>
      ))}
    </div>
  );
}

function Embed({ kind, title, src, children }: { kind: "map" | "video" | "calendar"; title: string; src: string | null; children?: React.ReactNode }) {
  if (!src || !title?.trim()) throw new Error(`A published ${kind} needs a title and a recognised address.`);
  return (
    <section className="editor-layout editor-embed" data-kind={kind}>
      <h2>{title}</h2>
      <iframe title={title} src={src} loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
        allow={kind === "video" ? "encrypted-media; picture-in-picture; fullscreen" : undefined} allowFullScreen />
      {children}
    </section>
  );
}

const components: PortableTextComponents = {
  types: {
    contentSection: ({ value }: { value: SectionContent }) => (
      <section className="editor-layout editor-section" data-tone={value.tone}>
        <h2>{value.heading}</h2>
        <PortableText value={value.body} />
      </section>
    ),
    contentTextImage: ({ value }: { value: TextImageContent }) => (
      <section className="editor-layout editor-text-image" data-image-position={value.imagePosition}>
        <div className="editor-layout-copy">
          {value.heading && <h2>{value.heading}</h2>}
          <PortableText value={value.body} />
        </div>
        <ContentImage image={value.image} />
      </section>
    ),
    contentHighlight: ({ value }: { value: HighlightContent }) => (
      <aside className="editor-layout editor-highlight" data-kind={value.kind}>
        <p className="eyebrow">{value.kind === "reminder" ? "Reminder" : value.kind === "announcement" ? "Announcement" : "Information"}</p>
        {value.heading && <h2>{value.heading}</h2>}
        <PortableText value={value.body} />
      </aside>
    ),
    contentMap: ({ value }: { value: MapContent }) => (
      <Embed kind="map" title={value.title} src={value.address?.trim() ? mapEmbedUrl(value.address.trim()) : null}>
        <p>{value.address} – <a href={mapSearchUrl(value.address)}>get directions in Google Maps</a></p>
      </Embed>
    ),
    contentVideo: ({ value }: { value: VideoContent }) => <Embed kind="video" title={value.title} src={videoEmbedUrl(value.url)} />,
    contentCalendar: ({ value }: { value: CalendarContent }) => <Embed kind="calendar" title={value.title} src={calendarEmbedUrl(value.calendar, value.view)} />,
    contentImage: ({ value }: { value: ImageContent }) => <ContentImage image={value} />,
    contentDownload: ({ value }: { value: DownloadContent }) => {
      if (!value.file?.asset?.url) throw new Error("A published download is missing its file.");
      return (
        <aside className="editor-download">
          <a className="button button-dark" href={value.file.asset.url} download>{value.title}</a>
          {value.description && <p>{value.description}</p>}
          <small>{value.file.asset.originalFilename} ({Math.max(1, Math.round(value.file.asset.size / 1024))} KB)</small>
        </aside>
      );
    },
    contentCards: ({ value }: { value: CardsContent }) => (
      <section className="editor-cards">{value.heading && <h2>{value.heading}</h2>}<EditorCards cards={value.cards} /></section>
    ),
    contentFaqs: ({ value }: { value: FaqContent }) => (
      <section className="editor-faqs">
        {value.heading && <h2>{value.heading}</h2>}
        {value.questions.map((question) => (
          <details className="reports-year" key={question._key}>
            <summary>{question.question}</summary>
            <div className="reports-year-content"><PortableText value={question.answer} /></div>
          </details>
        ))}
      </section>
    ),
  },
};

export function EditorContent({ body }: { body: Body }) {
  return <PortableText value={body} components={components} onMissingComponent={(message) => { throw new Error(message); }} />;
}
