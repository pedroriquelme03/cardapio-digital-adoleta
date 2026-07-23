"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";

export default function CategoryNav({ categories }: { categories: Category[] }) {
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(categories[0]?.id ?? null);

  // Estado do arrasto (drag-to-scroll) da barra
  const drag = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  // Destaca a categoria conforme a página é rolada
  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(`cat-${c.id}`))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace("cat-", ""));
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [categories]);

  // Mantém o botão ativo visível dentro da barra
  useEffect(() => {
    if (!active || !barRef.current) return;
    const btn = barRef.current.querySelector<HTMLElement>(
      `[data-cat="${active}"]`,
    );
    btn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  function scrollToCategory(id: string) {
    if (drag.current.moved) return; // ignora clique que na verdade foi um arrasto
    const el = document.getElementById(`cat-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActive(id);
    }
  }

  if (categories.length === 0) return null;

  return (
    <nav className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div
        ref={barRef}
        className="no-scrollbar flex cursor-grab gap-2 overflow-x-auto px-3 py-3 active:cursor-grabbing"
        onPointerDown={(e) => {
          const el = barRef.current;
          if (!el) return;
          drag.current = {
            down: true,
            moved: false,
            startX: e.clientX,
            scrollLeft: el.scrollLeft,
          };
        }}
        onPointerMove={(e) => {
          const el = barRef.current;
          if (!el || !drag.current.down) return;
          const dx = e.clientX - drag.current.startX;
          if (Math.abs(dx) > 5) drag.current.moved = true;
          el.scrollLeft = drag.current.scrollLeft - dx;
        }}
        onPointerUp={() => {
          drag.current.down = false;
          // libera o clique no próximo tick
          setTimeout(() => (drag.current.moved = false), 0);
        }}
        onPointerLeave={() => {
          drag.current.down = false;
        }}
      >
        {categories.map((category) => (
          <button
            key={category.id}
            data-cat={category.id}
            onClick={() => scrollToCategory(category.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
              active === category.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:border-primary/50"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>
    </nav>
  );
}
