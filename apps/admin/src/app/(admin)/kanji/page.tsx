import { KanjiList } from "@/components/kanji-list";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function KanjiPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; level?: string; page?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const parsedPage = Number(params.page ?? 1);

  return (
    <KanjiList
      supabase={supabase}
      q={params.q ?? ""}
      level={params.level ?? ""}
      page={Number.isInteger(parsedPage) ? parsedPage : 1}
    />
  );
}
