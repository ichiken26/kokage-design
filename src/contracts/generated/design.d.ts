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
 * 図鑑に置く1件。セマンティックHTMLと生CSSのみ。MCPへ出すときは mcp-design.schema.json へ写す。
 */
export interface Design {
  /**
   * ディレクトリ名。meta.json には書かない。
   */
  id: string;
  name: string;
  description: string;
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
  /**
   * 生CSS。外部url()と@importは不可。
   */
  css: string;
  /**
   * 着想元。コピー元ではない。無ければ null。
   */
  source_url?: string | null;
  created_at: string;
  updated_at: string;
}
