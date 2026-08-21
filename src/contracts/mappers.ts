import type { Design } from './generated/design'
import type { McpDesignSummary } from './generated/mcp-design-summary'
import type { McpDesign } from './generated/mcp-design'

export function toDesignSummary(design: Design): McpDesignSummary {
  return {
    id: design.id,
    name: design.name,
    description: design.description,
    genres: design.genres,
    design_type: design.design_type,
    category: design.category,
    tags: design.tags,
    favorite: design.favorite,
  }
}

export function toMcpDesign(design: Design): McpDesign {
  return {
    ...toDesignSummary(design),
    HTML_example: design.html,
    CSS_example: design.css,
    colors: design.colors,
    source_url: design.source_url ?? null,
  }
}
