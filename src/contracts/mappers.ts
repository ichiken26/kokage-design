import type { Design } from './generated/design'
import type { McpDesignSummary } from './generated/mcp-design-summary'
import type { McpDesign } from './generated/mcp-design'

export const defaultPublicOrigin = 'https://example.test'

export function designPageUrl(id: string, origin: string) {
  const base = origin.endsWith('/') ? origin : `${origin}/`
  return new URL(`ja/${id}`, base).href
}

export function toDesignSummary(
  design: Design,
  origin = defaultPublicOrigin,
): McpDesignSummary {
  return {
    id: design.id,
    name: design.name,
    description: design.description,
    genres: design.genres,
    design_type: design.design_type,
    category: design.category,
    tags: design.tags,
    favorite: design.favorite,
    url: designPageUrl(design.id, origin),
  }
}

export function toMcpDesign(design: Design, origin = defaultPublicOrigin): McpDesign {
  return {
    ...toDesignSummary(design, origin),
    HTML_example: design.html,
    CSS_example: design.css,
    colors: design.colors,
  }
}
