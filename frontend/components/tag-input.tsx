"use client"

import type React from "react"
import { useRef, useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface TagInputProps {
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  id?: string
  className?: string
}

/** Chip-style list editor. Enter / comma adds, Backspace on empty removes the last chip, paste splits on commas. */
export default function TagInput({ value, onChange, placeholder = "Type and press Enter", id, className }: TagInputProps) {
  const [draft, setDraft] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const add = (raw: string) => {
    const incoming = raw
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!incoming.length) return
    const seen = new Set(value.map((v) => v.toLowerCase()))
    const next = [...value]
    for (const item of incoming) {
      if (!seen.has(item.toLowerCase())) {
        next.push(item)
        seen.add(item.toLowerCase())
      }
    }
    onChange(next)
    setDraft("")
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      add(draft)
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={cn(
        "field flex min-h-[46px] cursor-text flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-flame-400 focus-within:shadow-glow",
        className,
      )}
    >
      {value.map((tag, i) => (
        <span key={`${tag}-${i}`} className="chip bg-paper-raised py-0.5 pr-1 text-ink">
          {tag}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChange(value.filter((_, j) => j !== i))
            }}
            className="rounded-full p-0.5 text-ink-faint hover:bg-paper-sunken hover:text-ink"
            aria-label={`Remove ${tag}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text")
          if (/[,\n]/.test(text)) {
            e.preventDefault()
            add(text)
          }
        }}
        placeholder={value.length ? "Add more…" : placeholder}
        className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-ink-faint"
      />
    </div>
  )
}
