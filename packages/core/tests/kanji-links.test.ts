import { describe, expect, it } from "vitest";
import { extractKanjiCharacters, isKanjiCharacter } from "../src";

describe("Kanji character links", () => {
  it("detects Kanji while excluding kana and punctuation", () => {
    expect(extractKanjiCharacters("毎日勉強します。"))
      .toEqual(["毎", "日", "勉", "強"]);
  });

  it("deduplicates repeated characters in a sentence", () => {
    expect(extractKanjiCharacters("日本日本"))
      .toEqual(["日", "本"]);
  });

  it("supports compatibility and extension Kanji ranges", () => {
    expect(isKanjiCharacter("日")).toBe(true);
    expect(isKanjiCharacter("あ")).toBe(false);
    expect(isKanjiCharacter("。")).toBe(false);
  });
});
