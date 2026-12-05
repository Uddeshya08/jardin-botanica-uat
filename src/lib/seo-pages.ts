// Public editorial/landing pages. Dynamic products and articles supply their own copy.
export const SEO_PAGES: Record<string, { title: string; description: string }> = {
  "the-lab": { title: "About Jardin Botanica | The Botanist's Lab", description: "The Botanist's Lab is where Jardin Botanica explores botanicals, formulation, scent and materials for body care and home fragrance." },
  candles: { title: "Scented Candles | Jardin Botanica", description: "Explore Jardin Botanica's scented candles and considered fragrance compositions for the home." },
  "home-creations": { title: "Home Fragrance | Jardin Botanica", description: "Discover Jardin Botanica's candles and home fragrances for everyday rituals." },
  "body-hands": { title: "Body & Hand Care | Jardin Botanica", description: "Discover Jardin Botanica's botanical body and hand care." },
  hands: { title: "Hand Care | Jardin Botanica", description: "Explore botanical hand care by Jardin Botanica." },
  "gift-sets": { title: "Gift Sets | Jardin Botanica", description: "Discover considered botanical gifts by Jardin Botanica." },
  "material-archive": { title: "Material Archive | Jardin Botanica", description: "Explore the materials behind Jardin Botanica's compositions." },
  journal: { title: "Journal | Jardin Botanica", description: "Stories on scent, materials, design and botanical care from Jardin Botanica." },
  careers: { title: "Careers | Jardin Botanica", description: "Explore creative opportunities with Jardin Botanica." },
  "help-and-faqs": { title: "Help & FAQs | Jardin Botanica", description: "Find answers about orders, shipping, returns and product care." },
  "returns-and-exchanges": { title: "Returns & Exchanges | Jardin Botanica", description: "Read Jardin Botanica's returns and exchanges policy." },
  "privacy-policy": { title: "Privacy Policy | Jardin Botanica", description: "Learn how Jardin Botanica collects, uses and protects personal information." },
  "terms-and-conditions": { title: "Terms & Conditions | Jardin Botanica", description: "Read the terms and conditions for shopping with Jardin Botanica." },
}

// Exclude utility routes, demos and unpublished product previews from discovery.
export const SITEMAP_PAGES = ["", "home-creations", "candles", "body-hands", "the-lab", "journal", "help-and-faqs", "returns-and-exchanges", "careers", "privacy-policy", "terms-and-conditions"]
