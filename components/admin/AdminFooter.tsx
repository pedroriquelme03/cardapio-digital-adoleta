const SUPPORT_WHATSAPP_URL =
  "https://wa.me/5545991070844?text=" +
  encodeURIComponent(
    "Olá Pedro preciso de ajuda com o Cardápio Digital Adoleta",
  );

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M17.472 14.382c-.297-.139-1.633-.807-1.887-.9-.253-.094-.437-.139-.62.139-.184.297-.713.9-.874 1.085-.161.184-.322.207-.6.069-.297-.139-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.297.298-.495.099-.198.05-.372-.025-.52-.075-.139-.62-1.495-.85-2.052-.224-.54-.451-.466-.62-.475l-.528-.01c-.184 0-.48.069-.732.372-.253.297-.96.938-.96 2.29s.984 2.658 1.12 2.842c.139.184 1.942 2.968 4.701 4.16.657.284 1.17.454 1.57.581.66.264 1.26.227 1.734.138.528-.1 1.633-.668 1.863-1.312.23-.645.23-1.198.161-1.312-.069-.114-.253-.184-.55-.322z" />
      <path d="M12.05 2.003A9.93 9.93 0 0 0 2.12 11.94c0 1.75.46 3.46 1.33 4.97L2 22l5.23-1.37a9.93 9.93 0 0 0 4.82 1.23h.004c5.47 0 9.93-4.46 9.93-9.93 0-2.65-1.03-5.14-2.91-7.02A9.9 9.9 0 0 0 12.05 2.003zm0 18.18h-.003a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.1.81.83-3.02-.2-.31a8.24 8.24 0 0 1-1.26-4.4 8.27 8.27 0 0 1 8.27-8.27c2.21 0 4.28.86 5.84 2.42a8.24 8.24 0 0 1 2.42 5.84 8.27 8.27 0 0 1-8.27 8.26z" />
    </svg>
  );
}

export default function AdminFooter() {
  return (
    <footer className="mt-auto border-t border-border px-4 py-6 text-center">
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
      <a
        href={SUPPORT_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#25D366] hover:underline"
      >
        <WhatsAppIcon className="h-4 w-4" />
        Suporte via WhatsApp
      </a>
    </footer>
  );
}
