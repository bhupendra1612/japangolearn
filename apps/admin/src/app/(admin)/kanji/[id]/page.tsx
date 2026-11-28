import { notFound } from "next/navigation";
import { KanjiEditor } from "@/components/kanji-editor";
import { formFromRow } from "@/lib/kanji-form";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditKanjiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("kanji").select("*").eq("id", id).maybeSingle();
  if (error || !data) notFound();

  return <KanjiEditor initial={formFromRow(data as Record<string, unknown>)} existingId={id} />;
}
