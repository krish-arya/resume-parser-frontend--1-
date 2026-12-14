"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Check, CheckCircle2, Loader2, Target, AlertTriangle, Wand2, X } from "lucide-react"
import type { TailorResult } from "@/app/api/tailor/route"
import type { ResumeData } from "@/lib/types"
import { cn } from "@/lib/utils"

export interface TailorInfo {
  role: string
  company: string
  score: number
}

interface TailorDialogProps {
  open: boolean
  data: ResumeData
  onClose: () => void
  onApply: (next: ResumeData, info: TailorInfo) => void
}

interface Change {
  key: string
  label: string
  before: string
  after: string
  apply: (d: ResumeData) => ResumeData
}

const STAGES = ["Reading the job description…", "Matching it against your experience…", "Rewriting your copy for this role…", "Almost there…"]

function buildChanges(data: ResumeData, r: TailorResult): Change[] {
  const changes: Change[] = []
  const push = (c: Change) => {
    if (c.after.trim() && c.after.trim() !== c.before.trim()) changes.push(c)
  }
  push({ key: "job_title", label: "Headline", before: data.job_title ?? "", after: r.job_title, apply: (d) => ({ ...d, job_title: r.job_title }) })
  push({
    key: "hero",
    label: "Hero tagline",
    before: data.hero_description ?? "",
    after: r.hero_description,
    apply: (d) => ({ ...d, hero_description: r.hero_description }),
  })
  push({
    key: "about",
    label: "About me",
    before: data.about_description ?? "",
    after: r.about_description,
    apply: (d) => ({ ...d, about_description: r.about_description }),
  })
  if (r.skills.join("|") !== data.skills.join("|")) {
    push({
      key: "skills",
      label: "Skills order (most relevant first)",
      before: data.skills.join(", "),
      after: r.skills.join(", "),
      apply: (d) => ({ ...d, skills: r.skills }),
    })
  }
  for (const e of r.experience) {
    const item = data.Experience[e.index]
    if (!item) continue
    push({
      key: `exp-${e.index}`,
      label: `${item.Position || "Role"}${item.Company ? ` · ${item.Company}` : ""}`,
      before: item.description ?? "",
      after: e.description,
      apply: (d) => ({
        ...d,
        Experience: d.Experience.map((x, i) => (i === e.index ? { ...x, description: e.description } : x)),
      }),
    })
  }
  for (const p of r.projects) {
    const item = data.projects[p.index]
    if (!item) continue
    push({
      key: `proj-${p.index}`,
      label: `Project · ${item.title || "Untitled"}`,
      before: item.desc,
      after: p.description,
      apply: (d) => ({ ...d, projects: d.projects.map((x, i) => (i === p.index ? { ...x, desc: p.description } : x)) }),
    })
  }
  return changes
}

function ScoreRing({ score }: { score: number }) {
  const r = 30
  const c = 2 * Math.PI * r
  const tone = score >= 75 ? "text-emerald-500" : score >= 50 ? "text-amber-500" : "text-red-500"
  return (
    <div className="relative grid h-20 w-20 shrink-0 place-items-center">
      <svg viewBox="0 0 72 72" className="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" strokeWidth="7" className="stroke-paper-sunken" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          stroke="currentColor"
          className={tone}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <span className="text-xl font-bold text-ink">{score}</span>
    </div>
  )
}

export default function TailorDialog({ open, data, onClose, onApply }: TailorDialogProps) {
  const [job, setJob] = useState("")
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TailorResult | null>(null)
  const [picked, setPicked] = useState<Record<string, boolean>>({})

  const changes = useMemo(() => (result ? buildChanges(data, result) : []), [data, result])
  const selected = changes.filter((c) => picked[c.key] !== false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, busy, onClose])

  useEffect(() => {
    if (!busy) return
    setStage(0)
    const timers = [4000, 10000, 18000].map((ms, i) => setTimeout(() => setStage(i + 1), ms))
    return () => timers.forEach(clearTimeout)
  }, [busy])

  if (!open) return null

  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Case studies aren't needed for tailoring; keep the request small.
        body: JSON.stringify({ resume: { ...data, case_studies: [] }, job }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || "Tailoring failed. Please try again.")
      setResult(body.result)
      setPicked({})
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tailoring failed. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const apply = () => {
    if (!result) return
    const next = selected.reduce((d, c) => c.apply(d), data)
    onApply(next, { role: result.target_role, company: result.target_company, score: result.match_score })
    setResult(null)
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/40 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tailor-title"
        className="card flex max-h-[92vh] w-full max-w-3xl animate-fade-up flex-col overflow-hidden shadow-lift"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-flame-50 text-flame-600">
              <Target className="h-5 w-5" />
            </span>
            <div>
              <h2 id="tailor-title" className="font-sans text-lg font-semibold text-ink">
                Tailor to a job
              </h2>
              <p className="text-sm text-ink-muted">
                {result
                  ? `${result.target_role || "This role"}${result.target_company ? ` at ${result.target_company}` : ""}`
                  : "Paste a job description. We'll score your fit and rewrite your copy for it, without inventing anything."}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="btn-ghost p-2" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {!result && (
            <div className="space-y-3">
              <label htmlFor="jd" className="field-label">
                Job description
              </label>
              <textarea
                id="jd"
                rows={13}
                className="field resize-y font-mono text-[13px] leading-relaxed"
                value={job}
                onChange={(e) => setJob(e.target.value)}
                disabled={busy}
                placeholder={"Senior Frontend Engineer — Acme\n\nWhat you'll do…\nWhat we're looking for…\n- 3+ years with React and TypeScript\n- …"}
              />
              <div className="flex items-center justify-between text-xs text-ink-faint">
                <span>Include the requirements section. That's what we match against.</span>
                <span>{job.trim().length.toLocaleString()} chars</span>
              </div>
              {busy && (
                <div className="flex items-center gap-3 rounded-xl border border-flame-200 bg-flame-50 p-3 text-sm text-ink-soft">
                  <Loader2 className="h-4 w-4 animate-spin text-flame-600" /> {STAGES[stage]}
                </div>
              )}
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
                </div>
              )}
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
                <ScoreRing score={result.match_score} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Match score</p>
                  <p className="mt-1 text-sm text-ink-soft">{result.verdict}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 flex items-center gap-1.5 font-sans text-sm font-semibold text-ink">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Where you're strong
                  </h3>
                  <ul className="space-y-2 text-sm text-ink-soft">
                    {result.strengths.map((s) => (
                      <li key={s} className="rounded-lg bg-emerald-50/70 px-3 py-2">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 flex items-center gap-1.5 font-sans text-sm font-semibold text-ink">
                    <AlertTriangle className="h-4 w-4 text-amber-600" /> Gaps to address
                  </h3>
                  {result.gaps.length ? (
                    <ul className="space-y-2 text-sm text-ink-soft">
                      {result.gaps.map((s) => (
                        <li key={s} className="rounded-lg bg-amber-50/70 px-3 py-2">
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-ink-muted">No obvious gaps. Nice.</p>
                  )}
                </div>
              </div>

              {(result.keywords_matched.length > 0 || result.keywords_missing.length > 0) && (
                <div>
                  <h3 className="mb-2 font-sans text-sm font-semibold text-ink">Keywords from the job</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.keywords_matched.map((k) => (
                      <span key={`m-${k}`} className="chip border-emerald-200 bg-emerald-50 text-emerald-800">
                        <Check className="h-3 w-3" /> {k}
                      </span>
                    ))}
                    {result.keywords_missing.map((k) => (
                      <span key={`x-${k}`} className="chip border-dashed text-ink-muted">
                        {k}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-ink-faint">
                    Dashed keywords aren't in your résumé. Add them only if they're true.
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-1 font-sans text-sm font-semibold text-ink">Suggested rewrites</h3>
                <p className="mb-3 text-xs text-ink-muted">Untick anything you don't want. Your site and PDF update together.</p>
                {changes.length === 0 && <p className="text-sm text-ink-muted">Your copy already fits this role well.</p>}
                <div className="space-y-2.5">
                  {changes.map((c) => {
                    const on = picked[c.key] !== false
                    return (
                      <label
                        key={c.key}
                        className={cn(
                          "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
                          on ? "border-flame-300 bg-flame-50/40" : "border-line bg-paper opacity-70",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={(e) => setPicked((p) => ({ ...p, [c.key]: e.target.checked }))}
                          className="mt-1 h-4 w-4 shrink-0 accent-flame-500"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">{c.label}</span>
                          {c.before.trim() && (
                            <span className="mt-1 block text-sm text-ink-faint line-through decoration-ink-faint/50">{c.before}</span>
                          )}
                          <span className="mt-1 block text-sm text-ink">{c.after}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-line bg-paper/60 px-5 py-3 sm:px-6">
          {result ? (
            <>
              <button type="button" onClick={() => setResult(null)} className="btn-ghost">
                <ArrowLeft className="h-4 w-4" /> Edit job
              </button>
              <button type="button" onClick={apply} disabled={selected.length === 0} className="btn-accent">
                <Check className="h-4 w-4" /> Apply {selected.length} change{selected.length === 1 ? "" : "s"}
              </button>
            </>
          ) : (
            <>
              <span className="hidden text-xs text-ink-faint sm:block">Takes about 15–30 seconds.</span>
              <button type="button" onClick={run} disabled={busy || job.trim().length < 80} className="btn-accent ml-auto">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {busy ? "Tailoring…" : "Score & tailor"}
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  )
}
