"use client";

import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { Copy, Loader2, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  EditorSelectionRange,
  getSelectedText,
  getSelectionRange,
  replaceSelectedText,
} from "@/hooks/useAIPanel";
import { toast } from "@/components/ui/app-toast";

type AIMode = "summarize" | "improve" | "grammar" | "concise" | "expand";
type AITab = "summarize" | "improve";

export function AISummarizePanel({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [tab, setTab] = useState<AITab>("summarize");
  const [output, setOutput] = useState("");
  const [beforeText, setBeforeText] = useState("");
  const [savedRange, setSavedRange] = useState<EditorSelectionRange | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAI(mode: AIMode) {
    if (!editor) return;

    setError("");
    setOutput("");

    const isSummary = mode === "summarize";
    const selectionRange = getSelectionRange(editor);
    const selectedText = getSelectedText(editor);
    const content = isSummary ? editor.getText() : selectedText;

    if (!isSummary) {
      if (!selectionRange || selectedText.trim().length < 10) {
        setError("Please select text in the editor first.");
        return;
      }

      setSavedRange(selectionRange);
      setBeforeText(selectedText);
    } else {
      setSavedRange(null);
      setBeforeText("");
    }

    if (content.trim().length < 20) {
      setError("Please add more text before using AI.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          mode,
        }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "AI unavailable quota exceeded ");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        setOutput((previous) => previous + decoder.decode(value));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI unavailable quota exceeded, please try again",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyOutput() {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);

      toast({
        type: "success",
        title: "Copied",
        description: "AI output copied to clipboard.",
      });
    } catch {
      toast({
        type: "error",
        title: "Copy failed",
        description: "Unable to copy output.",
      });
    }
  }

  function insertSummary() {
    if (!editor || !output.trim()) return;

    editor
      .chain()
      .focus()
      .insertContent(
        `<h2>AI Summary</h2><p>${escapeHtml(output).replace(
          /\n/g,
          "<br />",
        )}</p>`,
      )
      .run();

    toast({
      type: "success",
      title: "Summary inserted",
      description: "AI summary has been added to your document.",
    });
  }

  function acceptRewrite() {
    if (!editor || !output.trim()) return;

    replaceSelectedText(editor, output, savedRange);

    setBeforeText("");
    setSavedRange(null);

    toast({
      type: "success",
      title: "Rewrite accepted",
      description: "Selected text has been updated.",
    });
  }

  function rejectRewrite() {
    setOutput("");
    setBeforeText("");
    setSavedRange(null);
    setError("");
  }

  function closePanel() {
    if (loading) return;

    onOpenChange(false);
  }

  if (!open) return null;

  return (
    <aside className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm lg:items-stretch lg:justify-end">
      <button
        type="button"
        aria-label="Close AI assistant backdrop"
        className="absolute inset-0 cursor-default"
        onClick={closePanel}
      />

      <div className="relative flex max-h-[92dvh] min-h-[72dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-slate-900 shadow-2xl lg:h-dvh lg:max-h-none lg:min-h-0 lg:rounded-none lg:border-y-0 lg:border-r-0">
        <div className="flex h-auto shrink-0 items-start justify-between gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-lg font-black text-white">
              <Sparkles className="h-5 w-5 shrink-0 text-indigo-300" />
              AI Assistant
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Summarize or improve your selected writing.
            </p>
          </div>

          <button
            type="button"
            onClick={closePanel}
            disabled={loading}
            className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
            aria-label="Close AI assistant"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid shrink-0 grid-cols-2 border-b border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab("summarize");
              setError("");
            }}
            className={`px-4 py-3 text-sm font-bold transition ${
              tab === "summarize"
                ? "bg-indigo-600/20 text-indigo-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            Summarize
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("improve");
              setError("");
            }}
            className={`px-4 py-3 text-sm font-bold transition ${
              tab === "improve"
                ? "bg-indigo-600/20 text-indigo-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            Improve
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 [scrollbar-color:#475569_transparent] [scrollbar-width:thin] sm:px-6">
          <div className="space-y-4">
            {tab === "summarize" ? (
              <Button
                className="h-12 w-full rounded-2xl font-bold"
                onClick={() => void runAI("summarize")}
                disabled={loading || !editor}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </span>
                ) : (
                  "Generate Summary"
                )}
              </Button>
            ) : (
              <>
                <p className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm leading-6 text-slate-400">
                  Select text in the editor, then choose an action.
                </p>

                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                  <Button
                    variant="secondary"
                    className="h-11 rounded-2xl"
                    onClick={() => void runAI("improve")}
                    disabled={loading || !editor}
                  >
                    Improve Quality
                  </Button>

                  <Button
                    variant="secondary"
                    className="h-11 rounded-2xl"
                    onClick={() => void runAI("concise")}
                    disabled={loading || !editor}
                  >
                    Make Concise
                  </Button>

                  <Button
                    variant="secondary"
                    className="h-11 rounded-2xl"
                    onClick={() => void runAI("grammar")}
                    disabled={loading || !editor}
                  >
                    Fix Grammar
                  </Button>

                  <Button
                    variant="secondary"
                    className="h-11 rounded-2xl"
                    onClick={() => void runAI("expand")}
                    disabled={loading || !editor}
                  >
                    Expand
                  </Button>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-2xl border border-red-900/50 bg-red-950/40 p-4 text-sm leading-6 text-red-200">
                {error}
              </div>
            )}

            {tab === "improve" && beforeText && (
              <div className="rounded-2xl border border-red-900/50 bg-red-950/20 p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-red-300">
                  Before
                </p>

                <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-6 text-red-100 line-through decoration-red-400/70 [scrollbar-color:#7f1d1d_transparent] [scrollbar-width:thin]">
                  {beforeText}
                </p>
              </div>
            )}

            <div className="min-h-[220px] rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-200 sm:min-h-[260px]">
              <div className="whitespace-pre-wrap break-words">
                {output ||
                  (loading ? "Thinking..." : "AI output will appear here...")}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-800 bg-slate-900/95 px-5 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            <Button
              variant="secondary"
              className="h-11 rounded-2xl"
              onClick={() => void copyOutput()}
              disabled={!output}
            >
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>

            {tab === "summarize" ? (
              <Button
                className="h-11 rounded-2xl"
                onClick={insertSummary}
                disabled={!output || !editor}
              >
                Insert Summary
              </Button>
            ) : (
              <>
                <Button
                  className="h-11 rounded-2xl"
                  onClick={acceptRewrite}
                  disabled={!output || !editor}
                >
                  Accept Rewrite
                </Button>

                <Button
                  variant="ghost"
                  className="h-11 rounded-2xl min-[420px]:col-span-2"
                  onClick={rejectRewrite}
                  disabled={!output && !beforeText}
                >
                  Reject
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
