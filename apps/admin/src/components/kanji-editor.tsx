"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Plus, Save, Trash2 } from "lucide-react";
import { saveKanji } from "@/app/(admin)/kanji/actions";
import {
  emptyExample,
  emptyReading,
  emptyWord,
  JLPT_LEVELS,
  validateKanjiForm,
  type KanjiExampleForm,
  type KanjiFormState,
  type KanjiReadingForm,
  type KanjiWordForm,
} from "@/lib/kanji-form";
import { extractKanjiCharacters } from "@japangolearn/core";

type Props = {
  initial: KanjiFormState;
  existingId: number | null;
  kanjiOptions: KanjiOption[];
};

export type KanjiOption = { id: number; character: string };

function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {children}
      {help && <small>{help}</small>}
    </label>
  );
}

function ReadingRows({
  title,
  rows,
  onChange,
  onAdd,
  onRemove,
}: {
  title: string;
  rows: KanjiReadingForm[];
  onChange: (index: number, key: keyof KanjiReadingForm, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <section className="editor-subsection">
      <div className="editor-subheading">
        <div>
          <h4>{title}</h4>
          <p>Store the Japanese reading, romaji, and optional Hindi pronunciation.</p>
        </div>
        <button className="secondary-button" type="button" onClick={onAdd}>
          <Plus size={16} aria-hidden="true" /> Add reading
        </button>
      </div>
      {rows.length === 0 && <p className="editor-empty">No readings added yet.</p>}
      {rows.map((row, index) => (
        <div className="repeat-row" key={`${title}-${index}`}>
          <Field label="Reading">
            <input
              value={row.reading}
              onChange={(event) => onChange(index, "reading", event.target.value)}
              placeholder="ひ / ニチ"
            />
          </Field>
          <Field label="Romaji">
            <input
              value={row.romaji}
              onChange={(event) => onChange(index, "romaji", event.target.value)}
              placeholder="hi / nichi"
            />
          </Field>
          <Field label="Hindi pronunciation">
            <input
              value={row.hindi}
              onChange={(event) => onChange(index, "hindi", event.target.value)}
              placeholder="ही / निचि"
            />
          </Field>
          <button
            className="icon-button danger-icon-button"
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Remove ${title} reading ${index + 1}`}
            title="Remove reading"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
    </section>
  );
}

function KanjiLinkPicker({
  value,
  options,
  onChange,
}: {
  value: number[];
  options: KanjiOption[];
  onChange: (value: number[]) => void;
}) {
  const [query, setQuery] = useState("");
  const selected = new Set(value);
  const matches = options
    .filter((option) => !selected.has(option.id))
    .filter((option) => !query.trim() || option.character.includes(query.trim()))
    .slice(0, 12);

  return (
    <div className="kanji-link-picker">
      <span className="editor-field-label">Additional linked Kanji</span>
      <div className="kanji-link-chips">
        {value.map((id) => {
          const option = options.find((entry) => entry.id === id);
          if (!option) return null;
          return (
            <button
              className="kanji-link-chip"
              type="button"
              key={id}
              onClick={() => onChange(value.filter((entry) => entry !== id))}
              title="Remove link"
            >
              {option.character} ×
            </button>
          );
        })}
      </div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search a Kanji to link"
      />
      {!!query.trim() && (
        <div className="kanji-link-results">
          {matches.map((option) => (
            <button
              type="button"
              key={option.id}
              onClick={() => {
                onChange([...value, option.id]);
                setQuery("");
              }}
            >
              <strong>{option.character}</strong> <span>Kanji #{option.id}</span>
            </button>
          ))}
          {!matches.length && <small>No matching Kanji found.</small>}
        </div>
      )}
    </div>
  );
}

function DetectedKanji({ text, options }: { text: string; options: KanjiOption[] }) {
  const characters = extractKanjiCharacters(text);
  if (!characters.length) return null;
  return (
    <div className="detected-kanji">
      <span>Detected Kanji</span>
      <div className="detected-kanji-chips">
        {characters.map((character) => (
          <span
            className={options.some((option) => option.character === character) ? "detected-chip" : "detected-chip missing"}
            key={character}
            title={options.some((option) => option.character === character) ? "Kanji exists" : "Add this Kanji to connect it"}
          >
            {character}
          </span>
        ))}
      </div>
    </div>
  );
}

function WordRows({
  rows,
  options,
  onChange,
  onAdd,
  onRemove,
}: {
  rows: KanjiWordForm[];
  options: KanjiOption[];
  onChange: (index: number, key: keyof KanjiWordForm, value: string | number[]) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <section className="editor-section panel">
      <div className="editor-section-heading">
        <div>
          <p className="eyebrow">Related vocabulary</p>
          <h3>Words</h3>
          <p>Add as many useful words as needed. There is no four-word limit.</p>
        </div>
        <button className="secondary-button" type="button" onClick={onAdd}>
          <Plus size={16} aria-hidden="true" /> Add word
        </button>
      </div>
      {rows.length === 0 && <p className="editor-empty">No related words added yet.</p>}
      <div className="repeat-stack">
        {rows.map((row, index) => (
          <div className="repeat-card" key={`word-${index}`}>
            <div className="repeat-card-heading">
              <strong>Word {index + 1}</strong>
              <button className="danger-button" type="button" onClick={() => onRemove(index)}>
                <Trash2 size={15} aria-hidden="true" /> Remove
              </button>
            </div>
            <div className="editor-grid editor-grid-3">
              <Field label="Word">
                <input value={row.word} onChange={(event) => onChange(index, "word", event.target.value)} placeholder="日本" />
              </Field>
              <Field label="Hiragana">
                <input value={row.hiragana} onChange={(event) => onChange(index, "hiragana", event.target.value)} placeholder="にほん" />
              </Field>
              <Field label="Romaji">
                <input value={row.romaji} onChange={(event) => onChange(index, "romaji", event.target.value)} placeholder="nihon" />
              </Field>
              <Field label="Hindi pronunciation">
                <input value={row.hindi_pronunciation} onChange={(event) => onChange(index, "hindi_pronunciation", event.target.value)} placeholder="निहोन" />
              </Field>
              <Field label="Hindi meaning">
                <input value={row.hindi} onChange={(event) => onChange(index, "hindi", event.target.value)} placeholder="जापान" />
              </Field>
              <Field label="English meaning">
                <input value={row.english} onChange={(event) => onChange(index, "english", event.target.value)} placeholder="Japan" />
              </Field>
            </div>
            <DetectedKanji text={row.word} options={options} />
            <KanjiLinkPicker
              value={row.kanji_ids ?? []}
              options={options}
              onChange={(value) => onChange(index, "kanji_ids", value)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function ExampleRows({
  rows,
  options,
  onChange,
  onAdd,
  onRemove,
}: {
  rows: KanjiExampleForm[];
  options: KanjiOption[];
  onChange: (index: number, key: keyof KanjiExampleForm, value: string | number[]) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <section className="editor-section panel">
      <div className="editor-section-heading">
        <div>
          <p className="eyebrow">Usage in context</p>
          <h3>Example sentences</h3>
          <p>Each sentence can have its own pronunciation and Hindi translation.</p>
        </div>
        <button className="secondary-button" type="button" onClick={onAdd}>
          <Plus size={16} aria-hidden="true" /> Add example
        </button>
      </div>
      {rows.length === 0 && <p className="editor-empty">No examples added yet.</p>}
      <div className="repeat-stack">
        {rows.map((row, index) => (
          <div className="repeat-card" key={`example-${index}`}>
            <div className="repeat-card-heading">
              <strong>Example {index + 1}</strong>
              <button className="danger-button" type="button" onClick={() => onRemove(index)}>
                <Trash2 size={15} aria-hidden="true" /> Remove
              </button>
            </div>
            <div className="editor-grid editor-grid-2">
              <Field label="Japanese sentence">
                <textarea rows={2} value={row.jp} onChange={(event) => onChange(index, "jp", event.target.value)} placeholder="今日はいい天気です。" />
              </Field>
              <Field label="Hiragana">
                <textarea rows={2} value={row.hiragana} onChange={(event) => onChange(index, "hiragana", event.target.value)} placeholder="きょうはいいてんきです。" />
              </Field>
              <Field label="Romaji">
                <textarea rows={2} value={row.romaji} onChange={(event) => onChange(index, "romaji", event.target.value)} placeholder="Kyou wa ii tenki desu." />
              </Field>
              <Field label="Hindi pronunciation">
                <textarea rows={2} value={row.hindi_pronunciation} onChange={(event) => onChange(index, "hindi_pronunciation", event.target.value)} placeholder="क्यो वा ई तेन्कि देसु" />
              </Field>
              <Field label="Hindi meaning">
                <textarea rows={2} value={row.hindi} onChange={(event) => onChange(index, "hindi", event.target.value)} placeholder="आज मौसम अच्छा है।" />
              </Field>
              <Field label="English meaning">
                <textarea rows={2} value={row.english} onChange={(event) => onChange(index, "english", event.target.value)} placeholder="The weather is good today." />
              </Field>
            </div>
            <DetectedKanji text={row.jp} options={options} />
            <KanjiLinkPicker
              value={row.kanji_ids ?? []}
              options={options}
              onChange={(value) => onChange(index, "kanji_ids", value)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function KanjiEditor({ initial, existingId, kanjiOptions }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const updateField = <K extends keyof KanjiFormState>(key: K, value: KanjiFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const updateReading = (group: "kunyomi" | "onyomi", index: number, key: keyof KanjiReadingForm, value: string) =>
    setForm((current) => ({
      ...current,
      [group]: current[group].map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [key]: value } : entry
      ),
    }));

  const updateWord = (index: number, key: keyof KanjiWordForm, value: string | number[]) =>
    setForm((current) => ({
      ...current,
      vocabulary: current.vocabulary.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [key]: value } : entry
      ),
    }));

  const updateExample = (index: number, key: keyof KanjiExampleForm, value: string | number[]) =>
    setForm((current) => ({
      ...current,
      example_sentences: current.example_sentences.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [key]: value } : entry
      ),
    }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    const validationErrors = validateKanjiForm(form);
    if (validationErrors.length) {
      setError(validationErrors.join(" "));
      return;
    }

    startTransition(async () => {
      const result = await saveKanji(form, existingId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess(result.message);
      router.push(`/kanji/${result.id}`);
      router.refresh();
    });
  };

  return (
    <form className="stack kanji-editor" onSubmit={submit}>
      <div className="editor-toolbar">
        <button className="secondary-button" type="button" onClick={() => router.push("/kanji")}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to Kanji
        </button>
        <div className="editor-toolbar-actions">
          {success && <span className="editor-success"><Check size={16} aria-hidden="true" /> {success}</span>}
          <button className="primary-button" type="submit" disabled={isPending}>
            <Save size={16} aria-hidden="true" /> {isPending ? "Saving…" : existingId ? "Save changes" : "Create kanji"}
          </button>
        </div>
      </div>

      {error && <div className="form-error"><span>{error}</span></div>}

      <section className="editor-section panel">
        <div className="editor-section-heading">
          <div>
            <p className="eyebrow">{existingId ? `Kanji #${existingId}` : "New content"}</p>
            <h2>{existingId ? "Edit kanji" : "Add kanji"}</h2>
            <p>Complete the core information first, then add readings, words, and examples below.</p>
          </div>
        </div>
        <div className="editor-grid editor-grid-3">
          <Field label="Kanji character" help="Enter exactly one Japanese kanji character.">
            <input value={form.character} maxLength={2} onChange={(event) => updateField("character", event.target.value)} placeholder="日" autoFocus={!existingId} />
          </Field>
          <Field label="JLPT level">
            <select value={form.jlpt_level} onChange={(event) => updateField("jlpt_level", event.target.value as KanjiFormState["jlpt_level"])}>
              {JLPT_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
            </select>
          </Field>
          <Field label="Order index" help="Controls course order within the JLPT level.">
            <input type="number" min={1} step={1} value={form.order_index} onChange={(event) => updateField("order_index", event.target.value)} />
          </Field>
          <Field label="Stroke count">
            <input type="number" min={1} step={1} value={form.stroke_count} onChange={(event) => updateField("stroke_count", event.target.value)} />
          </Field>
          <Field label="Radical">
            <input value={form.radical} onChange={(event) => updateField("radical", event.target.value)} placeholder="日" />
          </Field>
          <Field label="Frequency rank">
            <input value={form.frequency_rank} onChange={(event) => updateField("frequency_rank", event.target.value)} placeholder="Top 100" />
          </Field>
          <Field label="Hiragana reading">
            <input value={form.hiragana} onChange={(event) => updateField("hiragana", event.target.value)} placeholder="ひ" />
          </Field>
          <Field label="Romaji reading">
            <input value={form.romaji} onChange={(event) => updateField("romaji", event.target.value)} placeholder="hi" />
          </Field>
          <Field label="Hindi pronunciation" help="Pronunciation aid, not the Hindi meaning.">
            <input value={form.hindi_pronunciation} onChange={(event) => updateField("hindi_pronunciation", event.target.value)} placeholder="ही" />
          </Field>
          <Field label="Icon name">
            <input value={form.icon} onChange={(event) => updateField("icon", event.target.value)} placeholder="sun" />
          </Field>
          <Field label="Image URL">
            <input value={form.image_url} onChange={(event) => updateField("image_url", event.target.value)} placeholder="https://…" />
          </Field>
          <Field label="Tags" help="Separate tags with commas or new lines.">
            <input value={form.tags} onChange={(event) => updateField("tags", event.target.value)} placeholder="time, nature, basic" />
          </Field>
        </div>
        <div className="editor-grid editor-grid-2 editor-margin-top">
          <Field label="English meanings" help="One meaning per line.">
            <textarea rows={3} value={form.meaning_en} onChange={(event) => updateField("meaning_en", event.target.value)} placeholder={'Sun\nDay'} />
          </Field>
          <Field label="Hindi meanings" help="One meaning per line.">
            <textarea rows={3} value={form.meaning_hi} onChange={(event) => updateField("meaning_hi", event.target.value)} placeholder={'सूर्य\nदिन'} />
          </Field>
          <Field label="Mnemonic">
            <textarea rows={3} value={form.mnemonic} onChange={(event) => updateField("mnemonic", event.target.value)} placeholder="Looks like a box with sun inside" />
          </Field>
          <Field label="Writing tip">
            <textarea rows={3} value={form.writing_tip} onChange={(event) => updateField("writing_tip", event.target.value)} placeholder="Top horizontal → vertical → close box" />
          </Field>
        </div>
      </section>

      <section className="editor-section panel">
        <div className="editor-section-heading">
          <div>
            <p className="eyebrow">Pronunciation</p>
            <h3>Readings</h3>
            <p>Keep kun’yomi and on’yomi separate so the app can teach them correctly.</p>
          </div>
        </div>
        <ReadingRows
          title="Kun’yomi"
          rows={form.kunyomi}
          onChange={(index, key, value) => updateReading("kunyomi", index, key, value)}
          onAdd={() => setForm((current) => ({ ...current, kunyomi: [...current.kunyomi, emptyReading()] }))}
          onRemove={(index) => setForm((current) => ({ ...current, kunyomi: current.kunyomi.filter((_, i) => i !== index) }))}
        />
        <ReadingRows
          title="On’yomi"
          rows={form.onyomi}
          onChange={(index, key, value) => updateReading("onyomi", index, key, value)}
          onAdd={() => setForm((current) => ({ ...current, onyomi: [...current.onyomi, emptyReading()] }))}
          onRemove={(index) => setForm((current) => ({ ...current, onyomi: current.onyomi.filter((_, i) => i !== index) }))}
        />
      </section>

      <WordRows
        rows={form.vocabulary}
        options={kanjiOptions}
        onChange={updateWord}
        onAdd={() => setForm((current) => ({ ...current, vocabulary: [...current.vocabulary, emptyWord()] }))}
        onRemove={(index) => setForm((current) => ({ ...current, vocabulary: current.vocabulary.filter((_, i) => i !== index) }))}
      />

      <ExampleRows
        rows={form.example_sentences}
        options={kanjiOptions}
        onChange={updateExample}
        onAdd={() => setForm((current) => ({ ...current, example_sentences: [...current.example_sentences, emptyExample()] }))}
        onRemove={(index) => setForm((current) => ({ ...current, example_sentences: current.example_sentences.filter((_, i) => i !== index) }))}
      />

      <section className="editor-section panel">
        <div className="editor-section-heading">
          <div>
            <p className="eyebrow">Relationships</p>
            <h3>Related and confusing kanji</h3>
            <p>Separate entries with commas or new lines.</p>
          </div>
        </div>
        <div className="editor-grid editor-grid-2">
          <Field label="Related kanji">
            <textarea rows={3} value={form.related_kanji} onChange={(event) => updateField("related_kanji", event.target.value)} placeholder="明, 時" />
          </Field>
          <Field label="Confusable kanji">
            <textarea rows={3} value={form.confusable_kanji} onChange={(event) => updateField("confusable_kanji", event.target.value)} placeholder="目, 曰" />
          </Field>
        </div>
      </section>

      <div className="editor-footer-actions">
        <button className="secondary-button" type="button" onClick={() => router.push("/kanji")}>
          Cancel
        </button>
        <button className="primary-button" type="submit" disabled={isPending}>
          <Save size={16} aria-hidden="true" /> {isPending ? "Saving…" : existingId ? "Save changes" : "Create kanji"}
        </button>
      </div>
    </form>
  );
}
