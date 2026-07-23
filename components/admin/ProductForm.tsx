"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Category, Product } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function ProductForm({
  action,
  categories,
  product,
}: {
  action: (formData: FormData) => void | Promise<void>;
  categories: Category[];
  product?: Product;
}) {
  const [preview, setPreview] = useState<string | null>(
    product?.image_url ?? null,
  );

  const field =
    "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary";

  return (
    <form action={action} className="space-y-4">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div>
        <label className="text-sm font-medium">Imagem do item</label>
        <div className="mt-1 flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-stone-100">
            {preview && (
              <Image src={preview} alt="Prévia" fill className="object-cover" />
            )}
          </div>
          <input
            type="file"
            name="image"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : product?.image_url ?? null);
            }}
            className="text-sm"
          />
        </div>
        {product && (
          <p className="mt-1 text-xs text-muted">
            Deixe em branco para manter a imagem atual.
          </p>
        )}
      </div>

      <label className="block text-sm font-medium">
        Nome
        <input
          type="text"
          name="name"
          required
          defaultValue={product?.name ?? ""}
          className={field}
        />
      </label>

      <label className="block text-sm font-medium">
        Categoria
        <select
          name="category_id"
          defaultValue={product?.category_id ?? ""}
          className={field}
        >
          <option value="">— Sem categoria —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Descrição
        <textarea
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className={field}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block text-sm font-medium">
          Preço (R$)
          <input
            type="number"
            name="price"
            step="0.01"
            min="0"
            required
            defaultValue={product?.price ?? ""}
            className={field}
          />
        </label>
        <label className="block text-sm font-medium">
          Ordem
          <input
            type="number"
            name="position"
            defaultValue={product?.position ?? 0}
            className={field}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="available"
          defaultChecked={product ? product.available : true}
          className="h-4 w-4"
        />
        Disponível no cardápio
      </label>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton>{product ? "Salvar alterações" : "Criar item"}</SubmitButton>
        <Link
          href="/admin"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-background"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
