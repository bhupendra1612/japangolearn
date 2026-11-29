import { KanjiEditor } from "@/components/kanji-editor";
import { emptyKanjiForm } from "@/lib/kanji-form";
import { requireAdmin } from "@/lib/auth";

export default async function NewKanjiPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("kanji").select("id, character").order("order_index").order("id");
  return <KanjiEditor initial={emptyKanjiForm()} existingId={null} kanjiOptions={data ?? []} />;
}
