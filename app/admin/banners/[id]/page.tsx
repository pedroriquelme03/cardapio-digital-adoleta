import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase";
import type { Banner } from "@/lib/types";
import BannerForm from "@/components/admin/BannerForm";
import { updateBanner } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditBannerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const { id } = await params;
  const supabase = getAdminClient();
  const { data: banner } = await supabase
    .from("banners")
    .select("*")
    .eq("id", id)
    .single();

  if (!banner) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link href="/admin" className="text-sm text-primary hover:underline">
        ← Voltar
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Editar banner</h1>
      <BannerForm action={updateBanner} banner={banner as Banner} />
    </div>
  );
}
