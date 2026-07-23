import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase";
import type { Category } from "@/lib/types";
import ProductForm from "@/components/admin/ProductForm";
import { createProduct } from "../../actions";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const supabase = getAdminClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("position")
    .order("created_at");
  const categories = (data ?? []) as Category[];

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link href="/admin" className="text-sm text-primary hover:underline">
        ← Voltar
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Novo item</h1>
      <ProductForm action={createProduct} categories={categories} />
    </div>
  );
}
