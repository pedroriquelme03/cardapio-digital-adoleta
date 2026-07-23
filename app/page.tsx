import Link from "next/link";
import BannerSlider from "@/components/BannerSlider";
import CategoryNav from "@/components/CategoryNav";
import ProductCard from "@/components/ProductCard";
import { getBanners, getMenu } from "@/lib/data";

// Sempre buscar dados atualizados do cardápio a cada requisição.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [banners, menu] = await Promise.all([getBanners(), getMenu()]);

  return (
    <div className="mx-auto w-full max-w-3xl bg-surface">
      <BannerSlider banners={banners} />

      <CategoryNav categories={menu} />

      <main className="px-3 pb-16 pt-4">
        {menu.length === 0 ? (
          <div className="py-24 text-center text-muted">
            <p className="text-lg font-medium">Cardápio em breve</p>
            <p className="mt-1 text-sm">
              Nenhum item cadastrado ainda.{" "}
              <Link href="/admin" className="text-primary underline">
                Acessar painel
              </Link>
            </p>
          </div>
        ) : (
          menu.map((category) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              className="scroll-anchor py-4"
            >
              <h2 className="mb-3 text-xl font-bold tracking-tight text-foreground">
                {category.name}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {category.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted">
        <Link href="/admin" className="hover:text-primary">
          Painel administrativo
        </Link>
      </footer>
    </div>
  );
}
