"use client"

import { useEffect } from "react"
import { AlertTriangle, Home, RefreshCw } from "lucide-react"
import Logo from "@/components/logo"

interface ErrorBoundaryProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Application error:", error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper p-4">
      <Logo className="mb-10" />
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-red-50">
          <AlertTriangle className="h-7 w-7 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-ink">Something went sideways</h1>
        <p className="mt-2 text-ink-muted">
          An unexpected error occurred. Your draft is saved in this browser, so you won&apos;t lose your edits.
        </p>
        {error.digest && <p className="mt-3 font-mono text-xs text-ink-faint">Ref: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={reset} className="btn-primary">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
          <a href="/" className="btn-secondary">
            <Home className="h-4 w-4" /> Home
          </a>
        </div>
      </div>
    </div>
  )
}
