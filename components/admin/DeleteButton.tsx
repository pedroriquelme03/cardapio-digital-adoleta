"use client";

import { useFormStatus } from "react-dom";

export default function DeleteButton({
  confirmMessage = "Tem certeza que deseja excluir?",
  label = "Excluir",
}: {
  confirmMessage?: string;
  label?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm(confirmMessage)) e.preventDefault();
      }}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? "..." : label}
    </button>
  );
}
