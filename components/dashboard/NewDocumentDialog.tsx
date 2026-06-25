"use client";

import { useRouter } from "next/navigation";
import { FilePlus2, Loader2, X } from "lucide-react";
import { useState } from "react";

import { toast } from "@/components/ui/app-toast";

type NewDocumentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NewDocumentDialog({
  open,
  onOpenChange,
}: NewDocumentDialogProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    const nextTitle = title.trim() || "Untitled Document";

    try {
      setLoading(true);

      const res = await fetch("/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: nextTitle,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Unable to create document");
      }

      const documentId = data?.id || data?.document?.id;

      if (!documentId) {
        throw new Error("Document created but ID was not returned.");
      }

      toast({
        type: "success",
        title: "Document created",
        description: "Opening your new document now.",
      });

      setTitle("");
      onOpenChange(false);

      router.push(`/editor/${documentId}`);
      router.refresh();
    } catch (error) {
      toast({
        type: "error",
        title: "Unable to create document",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return;

    setTitle("");
    onOpenChange(false);
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close new document dialog backdrop"
        className="absolute inset-0 cursor-default"
        onClick={handleClose}
      />

      <div className="relative max-h-[92dvh] w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20 sm:h-12 sm:w-12">
              <FilePlus2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <h3 className="text-xl font-black text-white">
              Create new document
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Start a fresh collaborative document.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <label
            htmlFor="new-document-title"
            className="mb-2 block text-sm font-bold text-slate-300"
          >
            Document title
          </label>

          <input
            id="new-document-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Untitled Document"
            className="h-12 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
            autoFocus
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleCreate();
              }

              if (event.key === "Escape") {
                event.preventDefault();
                handleClose();
              }
            }}
          />

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="h-11 rounded-xl border border-slate-700 px-4 text-sm font-bold text-slate-300 transition hover:bg-slate-800 disabled:opacity-60 sm:h-auto sm:py-2"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60 sm:h-auto sm:py-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
