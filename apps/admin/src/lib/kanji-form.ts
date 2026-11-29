export const JLPT_LEVELS = ["N5", "N4", "N3", "N2", "N1"] as const;

export type KanjiReadingForm = {
  reading: string;
  romaji: string;
  hindi: string;
};

export type KanjiWordForm = {
  word: string;
  hiragana: string;
  romaji: string;
  hindi_pronunciation: string;
  hindi: string;
  english: string;
  kanji_ids?: number[];
};

export type KanjiExampleForm = {
  jp: string;
  hiragana: string;
  romaji: string;
  hindi_pronunciation: string;
  hindi: string;
  english: string;
  kanji_ids?: number[];
};

export type KanjiFormState = {
  character: string;
  icon: string;
  hiragana: string;
  romaji: string;
  hindi_pronunciation: string;
  meaning_en: string;
  meaning_hi: string;
  stroke_count: string;
  radical: string;
  jlpt_level: (typeof JLPT_LEVELS)[number];
  order_index: string;
  frequency_rank: string;
  mnemonic: string;
  writing_tip: string;
  image_url: string;
  tags: string;
  related_kanji: string;
  confusable_kanji: string;
  kunyomi: KanjiReadingForm[];
  onyomi: KanjiReadingForm[];
  vocabulary: KanjiWordForm[];
  example_sentences: KanjiExampleForm[];
};

export type KanjiPayload = {
  character: string;
  icon: string;
  hiragana: string;
  romaji: string;
  hindi_pronunciation: string;
  meaning_en: string[];
  meaning_hi: string[];
  stroke_count: number;
  radical: string;
  jlpt_level: string;
  order_index: number;
  frequency_rank: string | null;
  mnemonic: string | null;
  writing_tip: string | null;
  image_url: string | null;
  tags: string[];
  related_kanji: string[];
  confusable_kanji: string[];
  kunyomi: KanjiReadingForm[];
  onyomi: KanjiReadingForm[];
  vocabulary: KanjiWordForm[];
  example_sentences: KanjiExampleForm[];
};

export const emptyReading = (): KanjiReadingForm => ({ reading: "", romaji: "", hindi: "" });
export const emptyWord = (): KanjiWordForm => ({
  word: "",
  hiragana: "",
  romaji: "",
  hindi_pronunciation: "",
  hindi: "",
  english: "",
  kanji_ids: [],
});
export const emptyExample = (): KanjiExampleForm => ({
  jp: "",
  hiragana: "",
  romaji: "",
  hindi_pronunciation: "",
  hindi: "",
  english: "",
  kanji_ids: [],
});

export const emptyKanjiForm = (): KanjiFormState => ({
  character: "",
  icon: "",
  hiragana: "",
  romaji: "",
  hindi_pronunciation: "",
  meaning_en: "",
  meaning_hi: "",
  stroke_count: "1",
  radical: "",
  jlpt_level: "N5",
  order_index: "1",
  frequency_rank: "",
  mnemonic: "",
  writing_tip: "",
  image_url: "",
  tags: "",
  related_kanji: "",
  confusable_kanji: "",
  kunyomi: [],
  onyomi: [],
  vocabulary: [],
  example_sentences: [],
});

const text = (value: unknown) => (typeof value === "string" ? value : "");
const lines = (value: string) =>
  value
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
const records = (value: unknown) => (Array.isArray(value) ? value : []);
const recordText = (value: unknown, key: string) =>
  value !== null && typeof value === "object"
    ? text((value as Record<string, unknown>)[key])
    : "";

export function formFromRow(row: Record<string, unknown>): KanjiFormState {
  const reading = (value: unknown): KanjiReadingForm[] =>
    records(value).map((entry) => ({
      reading: recordText(entry, "reading"),
      romaji: recordText(entry, "romaji"),
      hindi: recordText(entry, "hindi"),
    }));
  const vocabulary = records(row.vocabulary).map((entry) => ({
    word: recordText(entry, "word"),
    hiragana: recordText(entry, "hiragana"),
    romaji: recordText(entry, "romaji"),
    hindi_pronunciation: recordText(entry, "hindi_pronunciation"),
    hindi: recordText(entry, "hindi"),
    english: recordText(entry, "english"),
    kanji_ids: Array.isArray((entry as Record<string, unknown>).kanji_ids)
      ? ((entry as Record<string, unknown>).kanji_ids as unknown[]).filter(
          (id): id is number => typeof id === "number" && Number.isInteger(id) && id > 0
        )
      : [],
  }));
  const examples = records(row.example_sentences).map((entry) => ({
    jp: recordText(entry, "jp"),
    hiragana: recordText(entry, "hiragana"),
    romaji: recordText(entry, "romaji"),
    hindi_pronunciation: recordText(entry, "hindi_pronunciation"),
    hindi: recordText(entry, "hindi"),
    english: recordText(entry, "english"),
    kanji_ids: Array.isArray((entry as Record<string, unknown>).kanji_ids)
      ? ((entry as Record<string, unknown>).kanji_ids as unknown[]).filter(
          (id): id is number => typeof id === "number" && Number.isInteger(id) && id > 0
        )
      : [],
  }));

  return {
    character: text(row.character),
    icon: text(row.icon),
    hiragana: text(row.hiragana),
    romaji: text(row.romaji),
    hindi_pronunciation: text(row.hindi_pronunciation),
    meaning_en: Array.isArray(row.meaning_en) ? row.meaning_en.map(text).join("\n") : "",
    meaning_hi: Array.isArray(row.meaning_hi) ? row.meaning_hi.map(text).join("\n") : "",
    stroke_count: String(row.stroke_count ?? 1),
    radical: text(row.radical),
    jlpt_level: JLPT_LEVELS.includes(row.jlpt_level as (typeof JLPT_LEVELS)[number])
      ? (row.jlpt_level as (typeof JLPT_LEVELS)[number])
      : "N5",
    order_index: String(row.order_index ?? 1),
    frequency_rank: text(row.frequency_rank),
    mnemonic: text(row.mnemonic),
    writing_tip: text(row.writing_tip),
    image_url: text(row.image_url),
    tags: Array.isArray(row.tags) ? row.tags.map(text).join(", ") : "",
    related_kanji: Array.isArray(row.related_kanji) ? row.related_kanji.map(text).join(", ") : "",
    confusable_kanji: Array.isArray(row.confusable_kanji)
      ? row.confusable_kanji.map(text).join(", ")
      : "",
    kunyomi: reading(row.kunyomi),
    onyomi: reading(row.onyomi),
    vocabulary,
    example_sentences: examples,
  };
}

export function toKanjiPayload(form: KanjiFormState): KanjiPayload {
  const readings = (value: KanjiReadingForm[]) =>
    value
      .map((entry) => ({
        reading: entry.reading.trim(),
        romaji: entry.romaji.trim(),
        hindi: entry.hindi.trim(),
      }))
      .filter((entry) => entry.reading);
  const vocabulary = form.vocabulary
    .map((entry) => {
      const linkedIds = [...new Set((entry.kanji_ids ?? []).filter((id) => Number.isInteger(id) && id > 0))];
      return {
        word: entry.word.trim(),
        hiragana: entry.hiragana.trim(),
        romaji: entry.romaji.trim(),
        hindi_pronunciation: entry.hindi_pronunciation.trim(),
        hindi: entry.hindi.trim(),
        english: entry.english.trim(),
        ...(linkedIds.length ? { kanji_ids: linkedIds } : {}),
      };
    })
    .filter((entry) => entry.word || entry.hiragana);
  const examples = form.example_sentences
    .map((entry) => {
      const linkedIds = [...new Set((entry.kanji_ids ?? []).filter((id) => Number.isInteger(id) && id > 0))];
      return {
        jp: entry.jp.trim(),
        hiragana: entry.hiragana.trim(),
        romaji: entry.romaji.trim(),
        hindi_pronunciation: entry.hindi_pronunciation.trim(),
        hindi: entry.hindi.trim(),
        english: entry.english.trim(),
        ...(linkedIds.length ? { kanji_ids: linkedIds } : {}),
      };
    })
    .filter((entry) => entry.jp);

  return {
    character: form.character.trim(),
    icon: form.icon.trim(),
    hiragana: form.hiragana.trim(),
    romaji: form.romaji.trim(),
    hindi_pronunciation: form.hindi_pronunciation.trim(),
    meaning_en: lines(form.meaning_en),
    meaning_hi: lines(form.meaning_hi),
    stroke_count: Number(form.stroke_count),
    radical: form.radical.trim(),
    jlpt_level: form.jlpt_level,
    order_index: Number(form.order_index),
    frequency_rank: form.frequency_rank.trim() || null,
    mnemonic: form.mnemonic.trim() || null,
    writing_tip: form.writing_tip.trim() || null,
    image_url: form.image_url.trim() || null,
    tags: lines(form.tags),
    related_kanji: lines(form.related_kanji),
    confusable_kanji: lines(form.confusable_kanji),
    kunyomi: readings(form.kunyomi),
    onyomi: readings(form.onyomi),
    vocabulary,
    example_sentences: examples,
  };
}

export function validateKanjiForm(form: KanjiFormState): string[] {
  const errors: string[] = [];
  const characterCount = Array.from(form.character.trim()).length;
  if (characterCount !== 1) errors.push("Character must contain exactly one kanji character.");
  if (!form.meaning_en.trim()) errors.push("Add at least one English meaning.");
  const strokeCount = Number(form.stroke_count);
  if (!Number.isInteger(strokeCount) || strokeCount < 1) errors.push("Stroke count must be a positive whole number.");
  const orderIndex = Number(form.order_index);
  if (!Number.isInteger(orderIndex) || orderIndex < 1) errors.push("Order index must be a positive whole number.");
  form.kunyomi.forEach((entry, index) => {
    if (!entry.reading.trim()) errors.push(`Kun’yomi row ${index + 1} needs a reading.`);
  });
  form.onyomi.forEach((entry, index) => {
    if (!entry.reading.trim()) errors.push(`On’yomi row ${index + 1} needs a reading.`);
  });
  form.vocabulary.forEach((entry, index) => {
    if (entry.word.trim() || entry.hiragana.trim()) return;
    errors.push(`Word row ${index + 1} needs a word or hiragana value.`);
  });
  form.example_sentences.forEach((entry, index) => {
    if (!entry.jp.trim()) errors.push(`Example row ${index + 1} needs a Japanese sentence.`);
  });
  return errors;
}
