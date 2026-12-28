export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-12-23'

// Public identifiers, not secrets. The defaults let builds run without extra hosting configuration.
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '5ep6tsbr'
