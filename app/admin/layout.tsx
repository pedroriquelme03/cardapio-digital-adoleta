import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Painel — Cardápio Digital",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-full bg-background">{children}</div>;
}
