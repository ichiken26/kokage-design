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
 * catalog/<kind>/<name>/<id>/meta.json。id は葉ディレクトリ名。design_type はパスから合成し、このファイルには書かない。html/css は隣のファイル。
 */
export interface CatalogEntry {
  name: LocalizedName;
  description: LocalizedDescription;
  genres: Genres;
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
export interface LocalizedName {
  ja: string;
  en: string;
}
export interface LocalizedDescription {
  ja: string;
  en: string;
}
