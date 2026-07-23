import { getPublicClient } from "./supabase";
import type { Banner, Category, CategoryWithProducts, Product } from "./types";

/** Banners ativos, ordenados, para o slider da home. */
export async function getBanners(): Promise<Banner[]> {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .eq("active", true)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Todas as categorias, ordenadas. */
export async function getCategories(): Promise<Category[]> {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Todos os produtos, ordenados. */
export async function getProducts(): Promise<Product[]> {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Cardápio completo: categorias com seus produtos disponíveis aninhados.
 * Categorias sem produtos disponíveis são omitidas do cardápio público.
 */
export async function getMenu(): Promise<CategoryWithProducts[]> {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return categories
    .map((category) => ({
      ...category,
      products: products.filter(
        (product) => product.category_id === category.id && product.available,
      ),
    }))
    .filter((category) => category.products.length > 0);
}
