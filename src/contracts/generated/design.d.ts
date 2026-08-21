/* Generated from prompts/schemas. Do not edit. */

/**
 * @minItems 1
 * @maxItems 4
 */
export type Genres = [Genre] | [Genre, Genre] | [Genre, Genre, Genre] | [Genre, Genre, Genre, Genre];
export type Genre = "chic" | "simple" | "brutalist" | "editorial" | "soft" | "dense";
/**
 * キーが種類、値がその種類での名前。キーは1つだけ。
 */
export type DesignType =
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
/**
 * @maxItems 8
 */
export type Tags =
  | []
  | [Tag]
  | [Tag, Tag]
  | [Tag, Tag, Tag]
  | [Tag, Tag, Tag, Tag]
  | [Tag, Tag, Tag, Tag, Tag]
  | [Tag, Tag, Tag, Tag, Tag, Tag]
  | [Tag, Tag, Tag, Tag, Tag, Tag, Tag]
  | [Tag, Tag, Tag, Tag, Tag, Tag, Tag, Tag];
export type Tag = string;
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
 * 図鑑に置く1件。セマンティックHTMLと生CSSのみ。MCPへ出すときは mcp-design.schema.json へ写す。
 */
export interface Design {
  /**
   * 葉ディレクトリ名。meta.json には書かない。パスは catalog/<kind>/<name>/<id>。
   */
  id: string;
  name: LocalizedName;
  description: LocalizedDescription;
  genres: Genres;
  design_type: DesignType;
  category: string;
  tags: Tags;
  /**
   * 収録時のおすすめ。利用者ごとのフラグではない。
   */
  favorite: boolean;
  /**
   * 完成したセマンティックHTML。script不可。
   */
  html: string;
  css: ColorwayCss;
  colors: Colors;
  /**
   * 着想元。コピー元ではない。無ければ null。
   */
  source_url?: string | null;
  created_at: string;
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
/**
 * 色彩フォルダ名から収録CSS。ページ背景は含めない。ディスクは <color>/example.css。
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
