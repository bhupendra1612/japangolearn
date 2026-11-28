"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  toKanjiPayload,
  validateKanjiForm,
  type KanjiFormState,
} from "@/lib/kanji-form";

export type SaveKanjiResult =
  | { ok: true; id: number; message: string }
  | { ok: false; error: string };

export async function saveKanji(
  form: KanjiFormState,
  existingId: number | null
): Promise<SaveKanjiResult> {
  const validationErrors = validateKanjiForm(form);
  if (validationErrors.length) return { ok: false, error: validationErrors.join(" ") };

  const { supabase } = await requireAdmin();
  const payload = toKanjiPayload(form);

  if (existingId !== null) {
    const { error } = await supabase.from("kanji").update(payload).eq("id", existingId);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/kanji");
    revalidatePath(`/kanji/${existingId}`);
    return { ok: true, id: existingId, message: "Kanji saved successfully." };
  }

  const { data, error } = await supabase.from("kanji").insert(payload).select("id").single();
  if (error) return { ok: false, error: error.message };

  revalidatePath("/kanji");
  return { ok: true, id: data.id, message: "Kanji created successfully." };
}
