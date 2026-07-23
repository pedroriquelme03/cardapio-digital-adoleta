import { getAdminClient, getPublicClient, STORAGE_BUCKET } from "./supabase";
import type { FooterItem } from "./types";

export const FOOTER_STORAGE_PATH = "settings/footer.json";

function sortItems(items: FooterItem[]): FooterItem[] {
  return [...items].sort((a, b) => a.position - b.position || a.content.localeCompare(b.content));
}

/** Lê todos os itens do rodapé (admin). */
export async function readFooterItems(): Promise<FooterItem[]> {
  const supabase = getAdminClient();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(FOOTER_STORAGE_PATH);

  if (error || !data) {
    // Arquivo ainda não existe — rodapé vazio.
    return [];
  }

  try {
    const parsed = JSON.parse(await data.text()) as FooterItem[];
    return Array.isArray(parsed) ? sortItems(parsed) : [];
  } catch {
    return [];
  }
}

/** Persiste a lista completa do rodapé. */
export async function writeFooterItems(items: FooterItem[]): Promise<void> {
  const supabase = getAdminClient();
  const payload = Buffer.from(JSON.stringify(sortItems(items), null, 2), "utf-8");

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(FOOTER_STORAGE_PATH, payload, {
      contentType: "application/json",
      upsert: true,
    });

  if (error) throw error;
}

/** Itens ativos do rodapé para o cardápio público. */
export async function getFooterItems(): Promise<FooterItem[]> {
  const supabase = getPublicClient();
  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(FOOTER_STORAGE_PATH);

  try {
    const res = await fetch(data.publicUrl, { cache: "no-store" });
    if (!res.ok) return [];
    const parsed = (await res.json()) as FooterItem[];
    if (!Array.isArray(parsed)) return [];
    return sortItems(parsed.filter((item) => item.active && item.content?.trim()));
  } catch {
    return [];
  }
}
