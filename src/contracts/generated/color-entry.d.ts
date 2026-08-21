/* Generated from prompts/schemas. Do not edit. */

/**
 * catalog/<kind>/<name>/<id>/<color>/example.json。id はフォルダ名。css は隣の example.css。
 */
export interface ColorEntry {
  is_default: boolean;
  color_name: LocalizedName;
}
export interface LocalizedName {
  ja: string;
  en: string;
}
