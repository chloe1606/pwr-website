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
