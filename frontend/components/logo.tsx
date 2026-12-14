import { cn } from "@/lib/utils"

export default function Logo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-ink text-white shadow-card">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
          <path
            d="M7 4h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M9.5 15.5 12 13l2.5 2.5M12 13v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-flame-500 ring-2 ring-paper" />
      </span>
      {showWordmark && (
        <span className="font-display text-[17px] font-bold tracking-tight text-ink">
          LaunchMy<span className="text-flame-500">Folio</span>
        </span>
      )}
    </span>
  )
}
