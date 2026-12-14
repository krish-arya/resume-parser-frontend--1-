"use client"

import { useState } from "react"
import { Loader2, Sparkles, Undo2 } from "lucide-react"
import { useToast } from "@/components/toaster"
import { cn } from "@/lib/utils"

export type AIKind = "tagline" | "about" | "experience" | "project"

interface AIButtonProps {
  kind: AIKind
  text: string
  context: Record<string, unknown>
  onResult: (text: string) => void
  className?: string
}

/** "Improve with AI" / "Write with AI" + one-step undo. */
export default function AIButton({ kind, text, context, onResult, className }: AIButtonProps) {
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [previous, setPrevious] = useState<string | null>(null)
  const empty = !text.trim()

  const run = async () => {
    setBusy(true)
    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, text, context }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || "AI request failed")
      setPrevious(text)
      onResult(body.text)
    } catch (err) {
      toast({ variant: "error", title: "AI couldn't help this time", description: err instanceof Error ? err.message : undefined })
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {previous !== null && !busy && (
        <button
          type="button"
          onClick={() => {
            onResult(previous)
            setPrevious(null)
          }}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-ink-muted hover:bg-paper-sunken hover:text-ink"
        >
          <Undo2 className="h-3 w-3" /> Undo
        </button>
      )}
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="inline-flex items-center gap-1.5 rounded-full border border-flame-200 bg-flame-50 px-2.5 py-1 text-xs font-semibold text-flame-700 transition-colors hover:border-flame-300 hover:bg-flame-100 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
        {busy ? "Writing…" : empty ? "Write with AI" : "Improve with AI"}
      </button>
    </span>
  )
}
