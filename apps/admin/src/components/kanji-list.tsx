import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ChevronLeft, ChevronRight, Edit3, Plus, Search } from "lucide-react";
import { formatCell } from "@/lib/admin-data";
import { JLPT_LEVELS } from "@/lib/kanji-form";

const PAGE_SIZE = 50;

function pageHref(page: number, q: string, level: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (level) params.set("level", level);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/kanji?${query}` : "/kanji";
}

export async function KanjiList({
  supabase,
  q = "",
  level = "",
  page = 1,
}: {
  supabase: SupabaseClient;
  q?: string;
  level?: string;
  page?: number;
}) {
  const safePage = Math.max(1, page);
  const safeQuery = q.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().slice(0, 80);
  const safeLevel = JLPT_LEVELS.includes(level as (typeof JLPT_LEVELS)[number]) ? level : "";
  const from = (safePage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("kanji")
    .select("id, character, hiragana, romaji, meaning_en, jlpt_level, stroke_count, order_index, tags", {
      count: "exact",
    })
    .order("jlpt_level")
    .order("order_index")
    .order("id")
    .range(from, to);
  if (safeLevel) query = query.eq("jlpt_level", safeLevel);
  if (safeQuery) {
    const pattern = `%${safeQuery}%`;
    query = query.or(`character.ilike.${pattern},hiragana.ilike.${pattern},romaji.ilike.${pattern}`);
  }

  const { data, count, error } = await query;
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(safePage, totalPages);

  return (
    <div className="stack">
      <div className="editor-toolbar">
        <div>
          <p className="eyebrow">Content management</p>
          <h2>Kanji library</h2>
          <p className="page-intro">Create and update kanji with readings, words, and example sentences.</p>
        </div>
        <Link className="primary-button" href="/kanji/new">
          <Plus size={16} aria-hidden="true" /> Add kanji
        </Link>
      </div>

      <section className="panel kanji-list-panel">
        <form className="kanji-filter-form" method="get">
          <label>
            Search
            <span className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input name="q" defaultValue={q} placeholder="Character, hiragana, or romaji" />
            </span>
          </label>
          <label>
            JLPT level
            <select name="level" defaultValue={level}>
              <option value="">All levels</option>
              {JLPT_LEVELS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <button className="secondary-button" type="submit">Filter</button>
        </form>
        <div className="kanji-list-meta">
          <span>{total.toLocaleString("en-IN")} kanji records</span>
          <span>Page {currentPage} of {totalPages}</span>
        </div>
      </section>

      <section className="panel">
        {error ? (
          <div className="empty-state"><strong>Could not load Kanji.</strong><span>{error.message}</span></div>
        ) : !data?.length ? (
          <div className="empty-state"><strong>No kanji found.</strong><span>Try another search or create a new record.</span></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Character</th><th>Hiragana</th><th>Romaji</th><th>Meaning</th>
                  <th>JLPT</th><th>Strokes</th><th>Order</th><th>Tags</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="mono" data-label="ID">{row.id}</td>
                    <td data-label="Character" className="kanji-character-cell">{row.character}</td>
                    <td data-label="Hiragana">{row.hiragana || "—"}</td>
                    <td data-label="Romaji">{row.romaji || "—"}</td>
                    <td data-label="Meaning">{formatCell(row.meaning_en)}</td>
                    <td data-label="JLPT">{row.jlpt_level}</td>
                    <td data-label="Strokes">{row.stroke_count}</td>
                    <td data-label="Order">{row.order_index}</td>
                    <td data-label="Tags">{formatCell(row.tags)}</td>
                    <td data-label="Actions">
                      <Link className="table-action" href={`/kanji/${row.id}`}>
                        <Edit3 size={15} aria-hidden="true" /> Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <nav className="pagination" aria-label="Kanji pages">
        {currentPage > 1 ? (
          <Link className="secondary-button" href={pageHref(currentPage - 1, safeQuery, safeLevel)}>
            <ChevronLeft size={16} aria-hidden="true" /> Previous
          </Link>
        ) : <span />}
        {currentPage < totalPages && (
          <Link className="secondary-button" href={pageHref(currentPage + 1, safeQuery, safeLevel)}>
            Next <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
