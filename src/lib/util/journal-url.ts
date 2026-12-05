const LEGACY_JOURNAL_SLUGS: Record<string, string> = {
  "on-wax-rooms-and-scent": "on-wax-rooms-and-scent-home-fragrance-guide",
  "living-material-inside-the-world-of-jardin-botanica": "living-material-the-world-of-jardin-botanica",
}

export function resolveLegacyJournalSlug(slug: string): string {
  return LEGACY_JOURNAL_SLUGS[slug] || slug
}

export function getJournalCategorySlug(category?: string): string {
  return category?.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "archive"
}

export function getJournalPath(slug: string, category?: string, countryCode?: string): string {
  if (!slug) return "#"
  const prefix = countryCode ? `/${countryCode}` : ""
  return `${prefix}/journal/${getJournalCategorySlug(category)}/${encodeURIComponent(slug)}`
}

export type JournalArticleLink = {
  title: string
  slug: string
  category?: string
}
