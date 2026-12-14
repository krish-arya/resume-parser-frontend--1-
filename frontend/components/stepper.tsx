"use client"

import { Check } from "lucide-react"
import type { Step } from "@/lib/types"
import { cn } from "@/lib/utils"

export const STEPS: Array<{ id: Step; label: string }> = [
  { id: "upload", label: "Upload" },
  { id: "review", label: "Review" },
  { id: "design", label: "Design" },
  { id: "launch", label: "Launch" },
]

interface StepperProps {
  current: Step
  /** Steps the user may jump back to. */
  canVisit: (step: Step) => boolean
  onNavigate: (step: Step) => void
}

export default function Stepper({ current, canVisit, onNavigate }: StepperProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === current)

  return (
    <nav aria-label="Progress" className="mx-auto w-full max-w-xl">
      <ol className="flex items-center">
        {STEPS.map((s, i) => {
          const done = i < currentIndex
          const active = i === currentIndex
          const clickable = !active && canVisit(s.id)
          return (
            <li key={s.id} className={cn("flex items-center", i < STEPS.length - 1 && "flex-1")}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onNavigate(s.id)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-medium transition-colors",
                  clickable && "hover:bg-paper-sunken",
                  !clickable && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-all",
                    done && "bg-ink text-white",
                    active && "bg-flame-500 text-white shadow-glow",
                    !done && !active && "border border-line-strong bg-paper-raised text-ink-faint",
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("hidden sm:inline", active ? "text-ink" : done ? "text-ink-soft" : "text-ink-faint")}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span className={cn("mx-1 h-px flex-1 transition-colors", done ? "bg-ink" : "bg-line-strong")} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
