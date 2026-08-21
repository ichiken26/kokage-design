/* Generated from prompts/schemas. Do not edit. */

/**
 * HTTP一覧と search_designs で共有する検索条件。
 */
export interface SearchQuery {
  /**
   * name と description の ja / en 部分一致。
   */
  q?: string;
  genre?: "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense";
  category?: string;
  tag?: string;
  favorite?: boolean;
  design_type_kind?: "component" | "layout" | "flex" | "grid" | "animation" | "background" | "icon" | "token";
  /**
   * 例: button。kind と併用する。
   */
  design_type_name?: string;
  limit?: number;
  offset?: number;
}
