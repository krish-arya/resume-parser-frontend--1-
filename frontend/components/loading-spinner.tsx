import { Loader2 } from "lucide-react"
import Logo from "@/components/logo"

export default function LoadingSpinner({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-paper">
      <Logo />
      <div className="flex items-center gap-2 text-sm text-ink-muted">
        <Loader2 className="h-4 w-4 animate-spin text-flame-500" />
        {message}
      </div>
    </div>
  )
}
