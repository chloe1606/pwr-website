import Image from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "next-sanity";
import type { SitePageQueryResult, PageArticleQueryResult } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";
import { resolveContentLink } from "@/app/content-links";
import { cardColor } from "@/app/card-colors";

type Body = SitePageQueryResult[number]["body"];
type ImageContent = Extract<Body[number], { _type: "contentImage" }>;
type DownloadContent = Extract<Body[number], { _type: "contentDownload" }>;
type CardsContent = Extract<Body[number], { _type: "contentCards" }>;
type FaqContent = Extract<Body[number], { _type: "contentFaqs" }>;
type SectionContent = Extract<Body[number], { _type: "contentSection" }>;
type TextImageContent = Extract<Body[number], { _type: "contentTextImage" }>;
type HighlightContent = Extract<Body[number], { _type: "contentHighlight" }>;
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
          <Link className="card-link" href={href}>{card.linkText} <span aria-hidden="true">▶</span></Link>
        </article>
      ))}
    </div>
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
