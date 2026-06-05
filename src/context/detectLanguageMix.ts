export type InputLanguage = "english" | "chinese" | "mixed";

/**
 * Detect whether input text is English, Chinese, or mixed.
 *
 * Rules:
 * - Count Chinese characters (CJK Unified Ideographs range)
 * - Count English word tokens (a-z sequences)
 * - If contains any Chinese AND any English technical words → mixed
 * - If >30% Chinese → chinese
 * - Otherwise → english
 *
 * Technical terms like useState, Docker, etc. count as English words.
 */
export function detectLanguageMix(text: string): InputLanguage {
  if (!text || text.trim().length === 0) return "english";

  // Count Chinese characters (CJK Unified Ideographs)
  const chineseChars = (text.match(/[一-鿿㐀-䶿]/g) || []).length;

  // Count English word sequences (at least 2 chars to avoid single letters)
  const englishWords = (text.match(/[a-zA-Z][a-zA-Z0-9_.-]*/g) || []).length;

  // Has meaningful Chinese content
  const hasChinese = chineseChars >= 2;

  // Has meaningful English content
  const hasEnglish = englishWords >= 1;

  // Mixed: has both Chinese and English content
  if (hasChinese && hasEnglish) return "mixed";

  // Predominantly Chinese
  if (chineseChars > 0) return "chinese";

  // Default: English
  return "english";
}
