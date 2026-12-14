"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { AlertCircle, ArrowRight, Check, FileText, Loader2, Lock, UploadCloud, X } from "lucide-react"
import { cn } from "@/lib/utils"

const MAX_BYTES = 4 * 1024 * 1024

const STAGES = [
  { label: "Uploading your resume", after: 0 },
  { label: "Reading every page with AI", after: 2000 },
  { label: "Pulling out roles, projects and skills", after: 9000 },
  { label: "Writing your headline and bio", after: 18000 },
  { label: "Polishing the details…", after: 28000 },
]

interface UploadSectionProps {
  onFileUpload: (file: File) => Promise<void> | void
  isUploading: boolean
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function validate(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  if (!isPdf) return "That doesn't look like a PDF. Please upload your resume as a .pdf file."
  if (file.size > MAX_BYTES) return `That file is ${formatSize(file.size)}. The limit is 4 MB.`
  if (file.size === 0) return "That file is empty."
  return null
}

export default function UploadSection({ onFileUpload, isUploading }: UploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stage, setStage] = useState(0)

  // Advance the progress narration while the request is in flight.
  useEffect(() => {
    if (!isUploading) {
      setStage(0)
      return
    }
    const timers = STAGES.slice(1).map((s, i) => setTimeout(() => setStage(i + 1), s.after))
    return () => timers.forEach(clearTimeout)
  }, [isUploading])

  const pick = (f: File | undefined | null) => {
    if (!f) return
    const problem = validate(f)
    setError(problem)
    setFile(problem ? null : f)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    dragDepth.current = 0
    setDragActive(false)
    if (isUploading) return
    pick(e.dataTransfer.files?.[0])
  }

  const submit = async () => {
    if (!file || isUploading) return
    setError(null)
    await onFileUpload(file)
  }

  const clear = () => {
    setFile(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div id="upload" className="card relative scroll-mt-24 overflow-hidden p-2 shadow-lift">
      <div
        onDragEnter={(e) => {
          e.preventDefault()
          dragDepth.current++
          setDragActive(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          dragDepth.current = Math.max(0, dragDepth.current - 1)
          if (dragDepth.current === 0) setDragActive(false)
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={cn(
          "relative rounded-[14px] border-2 border-dashed p-6 transition-colors sm:p-8",
          dragActive
            ? "border-flame-400 bg-flame-50"
            : isUploading
              ? "border-line bg-paper-raised"
              : file
              ? "border-emerald-300 bg-emerald-50/40"
              : "border-line-strong bg-paper-sunken/50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0])}
          disabled={isUploading}
          aria-label="Upload resume PDF"
        />

        {isUploading ? (
          <div className="py-4" aria-live="polite">
            <div className="mb-5 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-white">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-ink">Reading {file?.name ?? "your resume"}</p>
                <p className="text-sm text-ink-muted">Usually takes 20–40 seconds</p>
              </div>
            </div>
            <ol className="space-y-2.5">
              {STAGES.map((s, i) => (
                <li
                  key={s.label}
                  className={cn(
                    "flex items-center gap-3 text-sm transition-opacity",
                    i > stage ? "opacity-35" : "opacity-100",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                      i < stage ? "bg-emerald-500 text-white" : i === stage ? "bg-flame-100" : "bg-line",
                    )}
                  >
                    {i < stage ? (
                      <Check className="h-3 w-3" strokeWidth={3} />
                    ) : i === stage ? (
                      <span className="h-2 w-2 animate-pulse rounded-full bg-flame-500" />
                    ) : null}
                  </span>
                  <span className={i === stage ? "font-medium text-ink" : "text-ink-soft"}>{s.label}</span>
                </li>
              ))}
            </ol>
            <div className="relative mt-6 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-flame-500 transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(94, 10 + stage * 21)}%` }}
              />
              <div className="shimmer-bar absolute inset-0" />
            </div>
          </div>
        ) : file ? (
          <div className="flex flex-col items-center py-2 text-center">
            <div className="flex w-full items-center gap-3 rounded-xl border border-line bg-paper-raised p-3 text-left shadow-card">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{file.name}</p>
                <p className="text-xs text-ink-muted">{formatSize(file.size)} · Ready to parse</p>
              </div>
              <button onClick={clear} className="btn-ghost p-2" aria-label="Remove file">
                <X className="h-4 w-4" />
              </button>
            </div>
            <button onClick={submit} className="btn-accent btn-lg mt-5 w-full">
              Generate my portfolio <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => inputRef.current?.click()} className="mt-2 text-xs font-medium text-ink-muted hover:text-ink">
              Choose a different file
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center rounded-xl py-6 text-center focus-visible:ring-offset-0"
          >
            <span
              className={cn(
                "grid h-14 w-14 place-items-center rounded-2xl border border-line bg-paper-raised shadow-card transition-transform",
                dragActive && "scale-110",
              )}
            >
              <UploadCloud className="h-6 w-6 text-flame-500" />
            </span>
            <span className="mt-4 text-base font-semibold text-ink">
              {dragActive ? "Drop it right here" : "Drop your resume here"}
            </span>
            <span className="mt-1 text-sm text-ink-muted">
              or <span className="font-medium text-flame-600 underline underline-offset-4">browse files</span> · PDF up
              to 4 MB
            </span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mx-2 mt-2 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 pb-2 pt-3 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" /> Never stored
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5" /> Multi-page PDFs welcome
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5" /> No sign-up
        </span>
      </div>
    </div>
  )
}
