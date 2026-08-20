/* Generated from prompts/schemas. Do not edit. */

/**
 * 公開 HTTP のエラー。収録検証の失敗は HTTP に出さず、テストまたは起動を落とす。
 */
export interface ErrorBody {
  /**
   * 人が読める一文。stackは載せない。
   */
  error: string;
  code: "bad_request" | "not_found" | "internal";
}
