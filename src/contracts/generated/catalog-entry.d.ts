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
 * catalog/<id>/meta.json。id はディレクトリ名であり、このファイルには書かない。html/css は隣のファイル。
 */
export interface CatalogEntry {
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
  source_url?: string | null;
  /**
   * 収録時に meta.json へ手で書く。実行時に now() しない。
   */
  created_at: string;
  /**
   * 収録時に meta.json へ手で書く。実行時に now() しない。
   */
  updated_at: string;
}
