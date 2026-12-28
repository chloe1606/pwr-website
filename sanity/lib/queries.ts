import {defineQuery} from 'next-sanity'

const linkProjection = `{
  kind, existing, url, "target": page->{_id, _type, "slug": slug.current}
}`
const imageProjection = `{..., asset->{_id, metadata {dimensions}}}`
const cardProjection = `{
  _key, title, description, linkText, "link": link ${linkProjection}, image ${imageProjection}
}`
const bodyProjection = `[] {
  ...,
  _type == "contentImage" => ${imageProjection},
  _type == "contentDownload" => {file {asset->{url, originalFilename, size}}},
  _type == "contentCards" => {cards[] ${cardProjection}},
  _type == "contentTextImage" => {image ${imageProjection}}
}`
const seoProjection = `seo {description, image ${imageProjection}}`
const contentTextProjection = `[] {
  title, heading, alt, caption, description, address, "text": pt::text(body),
  image {alt, caption},
  cards[] {title, description, linkText},
  questions[] {question, "answer": pt::text(answer)}
}`

export const homePageQuery = defineQuery(`
  *[_id == "homePage" && _type == "homePage"][0] {
    headingFirst, headingHighlight, headingLast, introduction,
    primaryLinkText, "primaryLink": primaryLink ${linkProjection},
    secondaryLinkText, "secondaryLink": secondaryLink ${linkProjection},
    ${seoProjection},
    photo { ..., asset->{_id, metadata {dimensions}} },
    cards[] { _key, title, text, linkText, href }
  }
`)

export const articlesQuery = defineQuery(`
  *[_type == "article" && defined(slug.current)] | order(title asc) {
    _id, title, summary, "slug": slug.current
  }
`)

export const searchArticlesQuery = defineQuery(`
  *[_type == "article" && defined(slug.current)] {
    _id, title, summary, "slug": slug.current,
    "bodyText": select(count(eventSections) > 0 || count(competitionSections) > 0 || count(reportSections) > 0 || count(recordSections) > 0 => "", pt::text(body)),
    "contentText": select(count(eventSections) > 0 || count(competitionSections) > 0 || count(reportSections) > 0 || count(recordSections) > 0 => [], body ${contentTextProjection}),
    competitionSections[] {
      heading, "text": pt::text(body), "contentText": body ${contentTextProjection},
      fixtures[] {round, date, race, "reportText": pt::text(report)},
      years[] {year, "text": pt::text(body), "contentText": body ${contentTextProjection}},
      "trailingText": pt::text(trailingBody), "trailingContent": trailingBody ${contentTextProjection}
    },
    reportSections[] {heading, year, "text": pt::text(body), "contentText": body ${contentTextProjection}},
    recordSections[] {
      heading, "text": pt::text(body), "contentText": body ${contentTextProjection},
      results[] {category, name, result, event, date}, selections[] {name, event, competition, date}
    },
    eventCalendar {title, description, linkText},
    eventSections[] {heading, introduction, cards[] {title, description, linkText}}
  }
`)

export const articleQuery = defineQuery(`
  *[_type == "article" && (slug.current == $slug || $slug in previousSlugs)] | order((slug.current == $slug) desc)[0] {
    _id, "slug": slug.current, layout, eyebrow, competitionName, title, summary, ${seoProjection}, body ${bodyProjection}, mapAddress, mapDirectionsUrl,
    competitionSections[] {
      ..., body ${bodyProjection}, fixtures[] {..., report},
      years[] {..., body ${bodyProjection}}, trailingBody ${bodyProjection}
    },
    reportSections[] {..., body ${bodyProjection}},
    recordSections[] {..., body ${bodyProjection}}
  }
`)

export const pageArticleQuery = defineQuery(`
  *[_type == "article" && _id == $id][0] {
    eyebrow, title, summary, ${seoProjection}, body ${bodyProjection},
    eventCalendar ${cardProjection},
    eventSections[] {_key, heading, introduction, category, cards[] ${cardProjection}}
  }
`)

export const siteNavigationQuery = defineQuery(`
  *[_id == "siteNavigation" && _type == "siteNavigation"][0] {
    items[] {_key, label, kind, "link": link ${linkProjection},
      links[] {_key, label, "link": link ${linkProjection}}},
    footerLinks[] {_key, label, "link": link ${linkProjection}}
  }
`)

export const sitePageQuery = defineQuery(`
  *[_type == "sitePage" && (slug.current == $slug || $slug in previousSlugs)] {
    _id, eyebrow, title, introduction, "slug": slug.current, ${seoProjection},
    body ${bodyProjection}
  }
`)

export const searchSitePagesQuery = defineQuery(`
  *[_type == "sitePage" && defined(slug.current)] {
    _id, title, introduction, "slug": slug.current, "bodyText": pt::text(body),
    "contentText": body ${contentTextProjection}
  }
`)

export const clubInfoPageQuery = defineQuery(`
  *[_id == $id && _type in ["weeklyRunsPage", "joiningPage"]][0] {
    pageTitle, eyebrow, headingFirst, headingHighlight, introduction,
    mainEyebrow, mainHeading, mainBody, primaryLink, secondaryBody,
    asideEyebrow, asideHeading, asideBody,
    cardsEyebrow, cardsHeading, cardsIntroduction, cards, moreLink, ${seoProjection}
  }
`)

export const clubContactsQuery = defineQuery(`
  *[_id == "clubContacts" && _type == "clubContacts"][0] {
    membershipRole, membershipEmail, trialEmailSubject, additionalContacts
  }
`)

export const sectionedClubPageQuery = defineQuery(`
  *[_id == $id && _type in ["beginnersPage", "aboutPage"]][0] {
    _type, pageTitle, hero, course, preparation, information, story, contact, ${seoProjection}
  }
`)

export const searchSectionedClubPagesQuery = defineQuery(`
  *[_id in ["beginnersPage", "aboutPage"] && _type in ["beginnersPage", "aboutPage"]] {
    _id, _type, pageTitle, hero,
    course {eyebrow, heading, "text": pt::text(body)},
    preparation {heading, "text": pt::text(body), button},
    information {eyebrow, heading, "text": pt::text(body), link},
    story {eyebrow, heading, "text": pt::text(body), button},
    contact
  }
`)

export const searchClubPagesQuery = defineQuery(`
  *[_id in ["weeklyRunsPage", "joiningPage"] && _type in ["weeklyRunsPage", "joiningPage"]] {
    _id, pageTitle, introduction,
    "bodyText": pt::text(mainBody),
    "secondaryText": pt::text(secondaryBody),
    "asideText": pt::text(asideBody),
    headingFirst, headingHighlight, mainHeading, asideHeading,
    cardsHeading, cardsIntroduction, cards, primaryLink, moreLink
  }
`)

export const sectionPageQuery = defineQuery(`
  *[_id == $id && _type == "sectionPage"][0] {
    eyebrow, title, introduction, ${seoProjection},
    cards[] {_key, title, description, "link": link ${linkProjection}}
  }
`)

export const searchSectionPagesQuery = defineQuery(`
  *[_type == "sectionPage"] {_id, title, introduction, cards[] {title, description}}
`)

export const knowledgeBasePageQuery = defineQuery(`
  *[_id == "knowledgeBasePage" && _type == "knowledgeBasePage"][0] {
    eyebrow, headingFirst, headingHighlight, introduction, ${seoProjection}
  }
`)

export const siteFooterQuery = defineQuery(`
  *[_id == "siteFooter" && _type == "siteFooter"][0] {
    linksHeading, contactHeading, slogan, meetingPlace, meetingArea, mapUrl, closingLine
  }
`)

export const siteDetailsQuery = defineQuery(`
  *[_id == "siteDetails" && _type == "siteDetails"][0] {
    clubName, nameFirstLine, nameSecondLine, homeTitle, description, pageLabel, articleLabel,
    logo ${imageProjection},
    joinButton {label, "link": link ${linkProjection}}
  }
`)
