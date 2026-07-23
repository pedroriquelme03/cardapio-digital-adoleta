import type { Metadata } from "next";
import AdminFooter from "@/components/admin/AdminFooter";

export const metadata: Metadata = {
  title: "Painel — Cardápio Digital",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <div className="flex-1">{children}</div>
      <AdminFooter />
    </div>
  );
}
