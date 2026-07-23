import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { readFooterItems } from "@/lib/footer";
import { getAdminClient } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import type { Banner, Category, FooterItem, Product } from "@/lib/types";
import SubmitButton from "@/components/admin/SubmitButton";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  createBanner,
  createCategory,
  createFooterItem,
  deleteBanner,
  deleteCategory,
  deleteFooterItem,
  deleteProduct,
  logout,
  updateCategory,
  updateFooterItem,
} from "./actions";

export const dynamic = "force-dynamic";

async function loadData() {
  const supabase = getAdminClient();
  const [banners, categories, products, footerItems] = await Promise.all([
    supabase.from("banners").select("*").order("position").order("created_at"),
    supabase.from("categories").select("*").order("position").order("created_at"),
    supabase.from("products").select("*").order("position").order("created_at"),
    readFooterItems(),
  ]);
  return {
    banners: (banners.data ?? []) as Banner[],
    categories: (categories.data ?? []) as Category[],
    products: (products.data ?? []) as Product[],
    footerItems: footerItems as FooterItem[],
  };
}

export default async function AdminDashboard() {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const { banners, categories, products, footerItems } = await loadData();
  const categoryName = (id: string | null) =>
    categories.find((c) => c.id === id)?.name ?? "Sem categoria";

  const field =
    "w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary";
  const card = "rounded-2xl border border-border bg-surface p-5 shadow-sm";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Painel do Cardápio</h1>
          <Link href="/" target="_blank" className="text-sm text-primary hover:underline">
            Ver cardápio →
          </Link>
        </div>
        <form action={logout}>
          <button className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface">
            Sair
          </button>
        </form>
      </header>

      {/* ---------------- PRODUTOS ---------------- */}
      <section className="mb-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Produtos ({products.length})</h2>
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            + Novo item
          </Link>
        </div>

        <div className="space-y-2">
          {products.length === 0 && (
            <p className="text-sm text-muted">Nenhum item cadastrado.</p>
          )}
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                {product.image_url && (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {product.name}
                  {!product.available && (
                    <span className="ml-2 rounded bg-stone-200 px-1.5 py-0.5 text-xs text-stone-600">
                      oculto
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted">
                  {categoryName(product.category_id)} · {formatPrice(product.price)}
                </p>
              </div>
              <Link
                href={`/admin/products/${product.id}`}
                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-background"
              >
                Editar
              </Link>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={product.id} />
                <DeleteButton confirmMessage={`Excluir "${product.name}"?`} />
              </form>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- CATEGORIAS ---------------- */}
      <section className="mb-10">
        <h2 className="mb-3 text-lg font-semibold">Categorias ({categories.length})</h2>

        <div className="space-y-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-surface p-3"
            >
              <form action={updateCategory} className="flex flex-1 flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={category.id} />
                <label className="flex-1 text-xs font-medium text-muted">
                  Nome
                  <input name="name" defaultValue={category.name} className={field} />
                </label>
                <label className="w-20 text-xs font-medium text-muted">
                  Ordem
                  <input
                    type="number"
                    name="position"
                    defaultValue={category.position}
                    className={field}
                  />
                </label>
                <SubmitButton>Salvar</SubmitButton>
              </form>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={category.id} />
                <DeleteButton
                  confirmMessage={`Excluir a categoria "${category.name}"? Os itens dela também serão excluídos.`}
                />
              </form>
            </div>
          ))}
        </div>

        <form action={createCategory} className={`mt-4 ${card}`}>
          <h3 className="mb-3 font-medium">Nova categoria</h3>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex-1 text-xs font-medium text-muted">
              Nome
              <input name="name" required className={field} placeholder="Ex.: Bebidas" />
            </label>
            <label className="w-20 text-xs font-medium text-muted">
              Ordem
              <input type="number" name="position" defaultValue={categories.length} className={field} />
            </label>
            <SubmitButton>Adicionar</SubmitButton>
          </div>
        </form>
      </section>

      {/* ---------------- BANNERS ---------------- */}
      <section className="mb-10">
        <h2 className="mb-3 text-lg font-semibold">Banners ({banners.length})</h2>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {banners.map((banner) => (
            <div key={banner.id} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="relative aspect-square bg-stone-100">
                <Image
                  src={banner.image_url}
                  alt={banner.title ?? "Banner"}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <span className="min-w-0 truncate text-sm">
                  {banner.title || "(sem título)"}
                  {!banner.active && (
                    <span className="ml-2 rounded bg-stone-200 px-1.5 py-0.5 text-xs text-stone-600">
                      inativo
                    </span>
                  )}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/admin/banners/${banner.id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-background"
                  >
                    Editar
                  </Link>
                  <form action={deleteBanner}>
                    <input type="hidden" name="id" value={banner.id} />
                    <DeleteButton confirmMessage="Excluir este banner?" />
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form action={createBanner} className={`mt-4 ${card}`} encType="multipart/form-data">
          <h3 className="mb-3 font-medium">Novo banner</h3>
          <div className="space-y-3">
            <label className="block text-xs font-medium text-muted">
              Imagem (obrigatória)
              <input type="file" name="image" accept="image/*" required className="mt-1 block text-sm" />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-muted">
                Título (opcional)
                <input name="title" className={field} />
              </label>
              <label className="block text-xs font-medium text-muted">
                Link ao clicar (opcional)
                <input name="link" type="url" placeholder="https://..." className={field} />
              </label>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-xs font-medium text-muted">
                Ordem
                <input type="number" name="position" defaultValue={banners.length} className={`${field} w-24`} />
              </label>
              <label className="flex items-center gap-2 pt-4 text-sm">
                <input type="checkbox" name="active" defaultChecked className="h-4 w-4" />
                Ativo
              </label>
            </div>
            <SubmitButton>Adicionar banner</SubmitButton>
          </div>
        </form>
      </section>

      {/* ---------------- RODAPÉ ---------------- */}
      <section className="mb-10">
        <h2 className="mb-1 text-lg font-semibold">Rodapé ({footerItems.length})</h2>
        <p className="mb-3 text-sm text-muted">
          Contato, endereço, redes sociais etc. Preencha o link para tornar o item clicável
          (WhatsApp, Instagram, Maps, telefone…).
        </p>

        <div className="space-y-2">
          {footerItems.length === 0 && (
            <p className="text-sm text-muted">Nenhum item no rodapé ainda.</p>
          )}
          {footerItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <form action={updateFooterItem} className="space-y-3">
                <input type="hidden" name="id" value={item.id} />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-muted">
                    Rótulo (opcional)
                    <input
                      name="label"
                      defaultValue={item.label ?? ""}
                      placeholder="Ex.: WhatsApp"
                      className={field}
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted">
                    Texto
                    <input
                      name="content"
                      required
                      defaultValue={item.content}
                      placeholder="Ex.: (45) 99999-9999"
                      className={field}
                    />
                  </label>
                </div>
                <label className="block text-xs font-medium text-muted">
                  Link (opcional — deixa o item clicável)
                  <input
                    name="link"
                    defaultValue={item.link ?? ""}
                    placeholder="https://wa.me/5545... ou tel:+5545... ou mailto:..."
                    className={field}
                  />
                </label>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="w-20 text-xs font-medium text-muted">
                    Ordem
                    <input
                      type="number"
                      name="position"
                      defaultValue={item.position}
                      className={field}
                    />
                  </label>
                  <label className="flex items-center gap-2 pb-2 text-sm">
                    <input
                      type="checkbox"
                      name="active"
                      defaultChecked={item.active}
                      className="h-4 w-4"
                    />
                    Ativo
                  </label>
                  <SubmitButton>Salvar</SubmitButton>
                </div>
              </form>
              <form action={deleteFooterItem} className="mt-2">
                <input type="hidden" name="id" value={item.id} />
                <DeleteButton confirmMessage={`Excluir "${item.content}" do rodapé?`} />
              </form>
            </div>
          ))}
        </div>

        <form action={createFooterItem} className={`mt-4 ${card}`}>
          <h3 className="mb-3 font-medium">Novo item do rodapé</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="block text-xs font-medium text-muted">
                Rótulo (opcional)
                <input name="label" placeholder="Ex.: Instagram" className={field} />
              </label>
              <label className="block text-xs font-medium text-muted">
                Texto
                <input
                  name="content"
                  required
                  placeholder="Ex.: @adoleta"
                  className={field}
                />
              </label>
            </div>
            <label className="block text-xs font-medium text-muted">
              Link (opcional — deixa o item clicável)
              <input
                name="link"
                placeholder="https://instagram.com/adoleta"
                className={field}
              />
            </label>
            <div className="flex flex-wrap items-end gap-3">
              <label className="w-20 text-xs font-medium text-muted">
                Ordem
                <input
                  type="number"
                  name="position"
                  defaultValue={footerItems.length}
                  className={field}
                />
              </label>
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input type="checkbox" name="active" defaultChecked className="h-4 w-4" />
                Ativo
              </label>
              <SubmitButton>Adicionar</SubmitButton>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
