"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarClock,
  ExternalLink,
  FileText,
  Loader2,
  MoreVertical,
  Pencil,
  Share2,
  Trash2,
  X,
} from "lucide-react";

import { ShareDocumentDialog } from "@/components/dashboard/ShareDocumentDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/app-toast";

export type DocumentCardData = {
  id: string;
  title: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  createdAt: string;
  updatedAt: string;
  members?: {
    id: string;
    role: "OWNER" | "EDITOR" | "VIEWER";
    user: {
      id: string;
      name: string;
      email: string;
      avatar?: string | null;
      color?: string | null;
    };
  }[];
};

type DocumentCardProps = {
  document: DocumentCardData;
  onChanged?: () => void | Promise<void>;
};

function formatDate(value?: string) {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DocumentCard({ document, onChanged }: DocumentCardProps) {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renameTitle, setRenameTitle] = useState(document.title);
  const [loading, setLoading] = useState(false);

  const isOwner = document.role === "OWNER";
  const canRename = document.role === "OWNER" || document.role === "EDITOR";
  const members = document.members || [];

  async function refreshAfterChange() {
    if (onChanged) {
      await onChanged();
    }

    router.refresh();
  }

  async function handleRename() {
    const nextTitle = renameTitle.trim();

    if (!canRename) {
      toast({
        type: "warning",
        title: "Rename not allowed",
        description: "Viewers cannot rename this document.",
      });
      return;
    }

    if (!nextTitle) {
      toast({
        type: "warning",
        title: "Title required",
        description: "Please enter a document title.",
      });
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`/api/documents/${document.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: nextTitle,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Unable to rename document.");
      }

      setRenameOpen(false);
      setMenuOpen(false);

      toast({
        type: "success",
        title: "Document renamed",
        description: "The document title has been updated.",
      });

      await refreshAfterChange();
    } catch (error) {
      toast({
        type: "error",
        title: "Rename failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!isOwner) {
      toast({
        type: "warning",
        title: "Delete not allowed",
        description: "Only the owner can delete this document.",
      });
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`/api/documents/${document.id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Unable to delete document.");
      }

      setDeleteOpen(false);
      setMenuOpen(false);

      toast({
        type: "success",
        title: "Document deleted",
        description: "The document has been removed.",
      });

      await refreshAfterChange();
    } catch (error) {
      toast({
        type: "error",
        title: "Delete failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <article className="group relative min-w-0 overflow-visible rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl shadow-black/10 transition hover:border-indigo-500/40 hover:bg-slate-900 sm:p-5 lg:hover:-translate-y-1">
        <div className="flex min-w-0 items-start justify-between gap-3 sm:gap-4">
          <Link
            href={`/editor/${document.id}`}
            className="min-w-0 flex-1"
            aria-label={`Open ${document.title || "Untitled Document"}`}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20 sm:h-12 sm:w-12">
              <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <h3 className="line-clamp-2 break-words text-base font-black leading-6 text-white sm:text-lg">
              {document.title || "Untitled Document"}
            </h3>

            <p className="mt-3 flex min-w-0 items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <CalendarClock className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Updated {formatDate(document.updatedAt)}
              </span>
            </p>
          </Link>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="Open document menu"
            >
              <MoreVertical className="h-5 w-5" />
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close document menu"
                  className="fixed inset-0 z-20 cursor-default bg-transparent"
                  onClick={() => setMenuOpen(false)}
                />

                <div className="absolute right-0 top-11 z-30 w-52 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-2 shadow-2xl">
                  <Link
                    href={`/editor/${document.id}`}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span className="truncate">Open</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      if (!canRename) {
                        toast({
                          type: "warning",
                          title: "Rename not allowed",
                          description: "Viewers cannot rename this document.",
                        });
                        return;
                      }

                      setRenameTitle(document.title);
                      setRenameOpen(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                  >
                    <Pencil className="h-4 w-4 shrink-0" />
                    <span className="truncate">Rename</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShareOpen(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                  >
                    <Share2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isOwner) {
                        toast({
                          type: "warning",
                          title: "Delete not allowed",
                          description:
                            "Only the owner can delete this document.",
                        });
                        return;
                      }

                      setDeleteOpen(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-300 transition hover:bg-red-950/50 hover:text-red-200"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex min-w-0 items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-[11px] font-black text-slate-300 sm:text-xs">
            {document.role}
          </span>

          <div className="flex min-w-0 -space-x-2 overflow-hidden">
            {members.slice(0, 4).map((member) => (
              <div
                key={member.id}
                title={`${member.user.name} (${member.role})`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 text-xs font-black text-white"
                style={{
                  backgroundColor: member.user.color || "#6366f1",
                }}
              >
                {member.user.name.charAt(0).toUpperCase()}
              </div>
            ))}

            {members.length > 4 && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-slate-800 text-xs font-black text-slate-300">
                +{members.length - 4}
              </div>
            )}
          </div>
        </div>
      </article>

      {renameOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90dvh] w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
              <div className="min-w-0">
                <h3 className="text-xl font-black text-white">
                  Rename document
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Update the title for this document.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                disabled={loading}
                className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
                aria-label="Close rename dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 py-5 sm:px-6">
              <input
                value={renameTitle}
                onChange={(event) => setRenameTitle(event.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
                placeholder="Document title"
                autoFocus
              />

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setRenameOpen(false)}
                  disabled={loading}
                  className="h-11 rounded-xl border border-slate-700 px-4 text-sm font-bold text-slate-300 transition hover:bg-slate-800 disabled:opacity-60 sm:h-auto sm:py-2"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void handleRename()}
                  disabled={loading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60 sm:h-auto sm:py-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this document?"
        description={`This will permanently delete "${
          document.title || "Untitled Document"
        }". This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        loading={loading}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
      />

      <ShareDocumentDialog
        docId={document.id}
        open={shareOpen}
        onOpenChange={setShareOpen}
      />
    </>
  );
}
