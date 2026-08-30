/* Generated from prompts/schemas. Do not edit. */

/**
 * @minItems 1
 * @maxItems 4
 */
export type Genres =
  | ["chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense"]
  | [
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense"
    ]
  | [
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense"
    ]
  | [
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense",
      "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense"
    ];
/**
 * @maxItems 8
 */
export type Tags =
  | []
  | [string]
  | [string, string]
  | [string, string, string]
  | [string, string, string, string]
  | [string, string, string, string, string]
  | [string, string, string, string, string, string]
  | [string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string];
/**
 * @minItems 1
 * @maxItems 8
 */
export type Colors =
  | [Color]
  | [Color, Color]
  | [Color, Color, Color]
  | [Color, Color, Color, Color]
  | [Color, Color, Color, Color, Color]
  | [Color, Color, Color, Color, Color, Color]
  | [Color, Color, Color, Color, Color, Color, Color]
  | [Color, Color, Color, Color, Color, Color, Color, Color];

/**
 * MCP / WebMCP が返す1件。AIがそのまま再利用できる形。Domain の html/css を HTML_example/CSS_example へ写す。
 */
export interface McpDesign {
  id: string;
  name: LocalizedName;
  description: LocalizedDescription;
  genres: Genres;
  /**
   * キーが種類、値がその種類での名前。キーは1つだけ。
   */
  design_type:
    | {
        component: string;
      }
    | {
        layout: string;
      }
    | {
        flex: string;
      }
    | {
        grid: string;
      }
    | {
        animation: string;
      }
    | {
        background: string;
      }
    | {
        icon: string;
      }
    | {
        token: string;
      };
  category: string;
  tags: Tags;
  favorite: boolean;
  /**
   * 公開詳細ページ。例: http://localhost:3000/ja/arrow-pair
   */
  url: string;
  /**
   * 収録HTMLの原文。sanitizeしない。
   */
  HTML_example: string;
  CSS_example: ColorwayCss;
  colors: Colors;
}
export interface LocalizedName {
  ja: string;
  en: string;
}
export interface LocalizedDescription {
  ja: string;
  en: string;
}
/**
 * 色彩ごとの収録CSS。ページ背景は含めない。sanitizeしない。
 */
export interface ColorwayCss {
  [k: string]: string;
}
export interface Color {
  /**
   * 色彩フォルダ名。
   */
  id: string;
  is_default: boolean;
  color_name: LocalizedName;
}
