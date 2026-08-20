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
 * MCP / WebMCP が返す1件。AIがそのまま再利用できる形。Domain の html/css を HTML_example/CSS_example へ写す。
 */
export interface McpDesign {
  id: string;
  name: string;
  description: string;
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
   * 収録HTMLの原文。sanitizeしない。
   */
  HTML_example: string;
  /**
   * 収録CSSの原文。sanitizeしない。
   */
  CSS_example: string;
  source_url?: string | null;
}
