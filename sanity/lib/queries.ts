import {defineQuery} from 'next-sanity'

export const homePageQuery = defineQuery(`
  *[_id == "homePage" && _type == "homePage"][0] {
    headingFirst, headingHighlight, headingLast, introduction,
    primaryLinkText, secondaryLinkText,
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
    _id, title, summary, "slug": slug.current, "bodyText": pt::text(body)
  }
`)

export const articleQuery = defineQuery(`
  *[_type == "article" && slug.current == $slug][0] {
    title, summary, body, mapAddress, mapDirectionsUrl
  }
`)

export const pageArticleQuery = defineQuery(`
  *[_type == "article" && _id == $id][0] {
    title, summary, body
  }
`)

export const clubInfoPageQuery = defineQuery(`
  *[_id == $id && _type in ["weeklyRunsPage", "joiningPage"]][0] {
    pageTitle, eyebrow, headingFirst, headingHighlight, introduction,
    mainEyebrow, mainHeading, mainBody, primaryLink, secondaryBody,
    asideEyebrow, asideHeading, asideBody,
    cardsEyebrow, cardsHeading, cardsIntroduction, cards, moreLink
  }
`)

export const clubContactsQuery = defineQuery(`
  *[_id == "clubContacts" && _type == "clubContacts"][0] {
    membershipRole, membershipEmail, trialEmailSubject, additionalContacts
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
