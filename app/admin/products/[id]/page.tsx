import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase";
import type { Category, Product } from "@/lib/types";
import ProductForm from "@/components/admin/ProductForm";
import { updateProduct } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const { id } = await params;
  const supabase = getAdminClient();

  const [{ data: product }, { data: categoriesData }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("categories").select("*").order("position").order("created_at"),
  ]);

  if (!product) notFound();
  const categories = (categoriesData ?? []) as Category[];

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link href="/admin" className="text-sm text-primary hover:underline">
        ← Voltar
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Editar item</h1>
      <ProductForm
        action={updateProduct}
        categories={categories}
        product={product as Product}
      />
    </div>
  );
}
