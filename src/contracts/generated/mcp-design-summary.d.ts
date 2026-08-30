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
 * 検索結果。コード全文は載せない。次に get_design を呼ぶための索引。
 */
export interface McpDesignSummary {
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
}
export interface LocalizedName {
  ja: string;
  en: string;
}
export interface LocalizedDescription {
  ja: string;
  en: string;
}
