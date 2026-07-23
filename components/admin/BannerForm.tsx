"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Banner } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function BannerForm({
  action,
  banner,
}: {
  action: (formData: FormData) => void | Promise<void>;
  banner: Banner;
}) {
  const [preview, setPreview] = useState<string | null>(banner.image_url);

  const field =
    "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={banner.id} />

      <div>
        <label className="text-sm font-medium">Imagem do banner</label>
        <div className="mt-1 flex flex-col gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-stone-100">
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
              setPreview(file ? URL.createObjectURL(file) : banner.image_url);
            }}
            className="text-sm"
          />
        </div>
        <p className="mt-1 text-xs text-muted">
          Deixe em branco para manter a imagem atual.
        </p>
      </div>

      <label className="block text-sm font-medium">
        Título (opcional)
        <input
          type="text"
          name="title"
          defaultValue={banner.title ?? ""}
          className={field}
        />
      </label>

      <label className="block text-sm font-medium">
        Link ao clicar (opcional)
        <input
          type="url"
          name="link"
          placeholder="https://..."
          defaultValue={banner.link ?? ""}
          className={field}
        />
      </label>

      <label className="block text-sm font-medium">
        Ordem
        <input
          type="number"
          name="position"
          defaultValue={banner.position}
          className={field}
        />
      </label>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="active"
          defaultChecked={banner.active}
          className="h-4 w-4"
        />
        Ativo no cardápio
      </label>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton>Salvar alterações</SubmitButton>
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
