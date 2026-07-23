import type { FooterItem } from "@/lib/types";

function isExternalLink(link: string) {
  return /^https?:\/\//i.test(link);
}

export default function SiteFooter({ items }: { items: FooterItem[] }) {
  return (
    <footer className="border-t border-border bg-surface px-4 py-8">
      <div className="mx-auto flex max-w-md flex-col gap-5 text-center">
        {items.map((item) => {
          const body = item.link ? (
            <a
              href={item.link}
              target={isExternalLink(item.link) ? "_blank" : undefined}
              rel={isExternalLink(item.link) ? "noopener noreferrer" : undefined}
              className="text-sm font-medium text-primary underline-offset-2 hover:underline"
            >
              {item.content}
            </a>
          ) : (
            <p className="text-sm text-foreground">{item.content}</p>
          );

          return (
            <div key={item.id}>
              {item.label && (
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-muted">
                  {item.label}
                </p>
              )}
              {body}
            </div>
          );
        })}

        <p className="text-xs text-muted">
          Desenvolvido por{" "}
          <a
            href="https://pedroriquelme.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary hover:underline"
          >
            Pedro Riquelme
          </a>
        </p>
      </div>
    </footer>
  );
}
