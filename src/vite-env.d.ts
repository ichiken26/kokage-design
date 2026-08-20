declare module 'virtual:catalog-css' {
  const sources: Record<string, string>
  export default sources
}

declare module 'virtual:api-specs' {
  export const openApi: object
  export const webMcp: object
  export const mcpSchemas: {
    getDesignInput: Record<string, unknown>
    mcpDesign: Record<string, unknown>
    mcpSearchResult: Record<string, unknown>
    searchQuery: Record<string, unknown>
  }
}
