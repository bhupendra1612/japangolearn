/** CJK ranges used by Japanese Kanji, including common compatibility and extension blocks. */
export function isKanjiCharacter(value: string): boolean {
  if (!value) return false;
  const codePoint = value.codePointAt(0);
  if (codePoint === undefined) return false;
  return (
    (codePoint >= 0x3400 && codePoint <= 0x4dbf) ||
    (codePoint >= 0x4e00 && codePoint <= 0x9fff) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0x20000 && codePoint <= 0x2fa1f)
  );
}

/** Returns unique Kanji in visual order, so a word can be connected to its characters. */
export function extractKanjiCharacters(value: string): string[] {
  return [...new Set(Array.from(value).filter(isKanjiCharacter))];
}
