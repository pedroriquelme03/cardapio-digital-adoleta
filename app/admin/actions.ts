"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminClient, STORAGE_BUCKET } from "@/lib/supabase";
import { readFooterItems, writeFooterItems } from "@/lib/footer";
import {
  createSession,
  destroySession,
  isAuthenticated,
  verifyPassword,
} from "@/lib/auth";

// ------------------------------------------------------------
// Autenticação
// ------------------------------------------------------------

export async function login(_prev: unknown, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!verifyPassword(password)) {
    return { error: "Senha incorreta." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/** Garante que a action só roda para um usuário autenticado. */
async function requireAuth() {
  if (!(await isAuthenticated())) {
    throw new Error("Não autorizado.");
  }
}

// ------------------------------------------------------------
// Upload de imagem para o Storage
// ------------------------------------------------------------

/** Sobe um arquivo para o bucket público e retorna a URL pública. */
async function uploadImage(file: File, folder: string): Promise<string> {
  const supabase = getAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

function fileProvided(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

// ------------------------------------------------------------
// Categorias
// ------------------------------------------------------------

export async function createCategory(formData: FormData) {
  await requireAuth();
  const name = String(formData.get("name") ?? "").trim();
  const position = Number(formData.get("position") ?? 0);
  if (!name) throw new Error("Nome da categoria é obrigatório.");

  const supabase = getAdminClient();
  const { error } = await supabase
    .from("categories")
    .insert({ name, position });
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateCategory(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const position = Number(formData.get("position") ?? 0);
  if (!id || !name) throw new Error("Dados inválidos.");

  const supabase = getAdminClient();
  const { error } = await supabase
    .from("categories")
    .update({ name, position })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteCategory(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("ID inválido.");

  const supabase = getAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

// ------------------------------------------------------------
// Produtos
// ------------------------------------------------------------

export async function createProduct(formData: FormData) {
  await requireAuth();
  const name = String(formData.get("name") ?? "").trim();
  const category_id = String(formData.get("category_id") ?? "") || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const price = Number(formData.get("price") ?? 0);
  const position = Number(formData.get("position") ?? 0);
  const available = formData.get("available") === "on";
  if (!name) throw new Error("Nome do item é obrigatório.");

  const image = formData.get("image");
  const image_url = fileProvided(image)
    ? await uploadImage(image, "products")
    : null;

  const supabase = getAdminClient();
  const { error } = await supabase.from("products").insert({
    name,
    category_id,
    description,
    price,
    position,
    available,
    image_url,
  });
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function updateProduct(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const category_id = String(formData.get("category_id") ?? "") || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const price = Number(formData.get("price") ?? 0);
  const position = Number(formData.get("position") ?? 0);
  const available = formData.get("available") === "on";
  if (!id || !name) throw new Error("Dados inválidos.");

  const update: Record<string, unknown> = {
    name,
    category_id,
    description,
    price,
    position,
    available,
  };

  const image = formData.get("image");
  if (fileProvided(image)) {
    update.image_url = await uploadImage(image, "products");
  }

  const supabase = getAdminClient();
  const { error } = await supabase.from("products").update(update).eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function deleteProduct(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("ID inválido.");

  const supabase = getAdminClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

// ------------------------------------------------------------
// Banners
// ------------------------------------------------------------

export async function createBanner(formData: FormData) {
  await requireAuth();
  const title = String(formData.get("title") ?? "").trim() || null;
  const link = String(formData.get("link") ?? "").trim() || null;
  const position = Number(formData.get("position") ?? 0);
  const active = formData.get("active") === "on";

  const image = formData.get("image");
  if (!fileProvided(image)) throw new Error("Selecione uma imagem para o banner.");
  const image_url = await uploadImage(image, "banners");

  const supabase = getAdminClient();
  const { error } = await supabase
    .from("banners")
    .insert({ title, link, position, active, image_url });
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateBanner(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim() || null;
  const link = String(formData.get("link") ?? "").trim() || null;
  const position = Number(formData.get("position") ?? 0);
  const active = formData.get("active") === "on";
  if (!id) throw new Error("ID inválido.");

  const update: Record<string, unknown> = {
    title,
    link,
    position,
    active,
  };

  const image = formData.get("image");
  if (fileProvided(image)) {
    update.image_url = await uploadImage(image, "banners");
  }

  const supabase = getAdminClient();
  const { error } = await supabase.from("banners").update(update).eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function deleteBanner(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("ID inválido.");

  const supabase = getAdminClient();
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

// ------------------------------------------------------------
// Rodapé
// ------------------------------------------------------------

export async function createFooterItem(formData: FormData) {
  await requireAuth();
  const label = String(formData.get("label") ?? "").trim() || null;
  const content = String(formData.get("content") ?? "").trim();
  const link = String(formData.get("link") ?? "").trim() || null;
  const position = Number(formData.get("position") ?? 0);
  const active = formData.get("active") === "on";
  if (!content) throw new Error("O texto do item é obrigatório.");

  const items = await readFooterItems();
  items.push({
    id: crypto.randomUUID(),
    label,
    content,
    link,
    position,
    active,
  });
  await writeFooterItems(items);

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateFooterItem(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const label = String(formData.get("label") ?? "").trim() || null;
  const content = String(formData.get("content") ?? "").trim();
  const link = String(formData.get("link") ?? "").trim() || null;
  const position = Number(formData.get("position") ?? 0);
  const active = formData.get("active") === "on";
  if (!id || !content) throw new Error("Dados inválidos.");

  const items = await readFooterItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("Item não encontrado.");

  items[index] = { ...items[index], label, content, link, position, active };
  await writeFooterItems(items);

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteFooterItem(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("ID inválido.");

  const items = await readFooterItems();
  await writeFooterItems(items.filter((item) => item.id !== id));

  revalidatePath("/admin");
  revalidatePath("/");
}
