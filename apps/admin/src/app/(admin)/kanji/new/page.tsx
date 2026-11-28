import { KanjiEditor } from "@/components/kanji-editor";
import { emptyKanjiForm } from "@/lib/kanji-form";

export default function NewKanjiPage() {
  return <KanjiEditor initial={emptyKanjiForm()} existingId={null} />;
}
