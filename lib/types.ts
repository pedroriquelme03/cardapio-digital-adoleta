export type Banner = {
  id: string;
  image_url: string;
  title: string | null;
  link: string | null;
  position: number;
  active: boolean;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  position: number;
  created_at: string;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  position: number;
  available: boolean;
  created_at: string;
};

/** Categoria com seus produtos, usada na renderização do cardápio. */
export type CategoryWithProducts = Category & {
  products: Product[];
};
