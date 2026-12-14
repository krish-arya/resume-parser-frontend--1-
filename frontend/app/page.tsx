"use client"

import { useCallback, useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  FileClock,
  FileText,
  Target,
  Undo2,
  Loader2,
  Palette,
  PartyPopper,
  PenSquare,
  RotateCcw,
  X,
} from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"
import UploadSection from "@/components/upload-section"
import ReviewEditor from "@/components/review-editor"
import DesignStudio from "@/components/design-studio"
import Stepper from "@/components/stepper"
import { DeviceToggle, LivePreview, type Device } from "@/components/site-preview"
import TailorDialog, { type TailorInfo } from "@/components/tailor-dialog"
import { FAQ, FinalCTA, Hero, HowItWorks, Stats, Templates } from "@/components/landing"
import { useToast } from "@/components/toaster"
import { buildSiteZip } from "@/lib/site/build"
import { getTheme } from "@/lib/site/themes"
import {
  DEFAULT_SETTINGS,
  normalizeResume,
  normalizeSettings,
  type ResumeData,
  type SiteSettings,
  type Step,
  type ThemeId,
} from "@/lib/types"

const STORAGE_KEY = "launchmyfolio:draft:v2"

interface Draft {
  resumeData: ResumeData
  settings: SiteSettings
  savedAt: number
}

/** Turn API / network errors into something a human can act on. */
function friendlyError(raw: unknown, fallback: string): string {
  const msg = raw instanceof Error ? raw.message : typeof raw === "string" ? raw : ""
  if (/failed to fetch|network|ECONNREFUSED|fetch failed/i.test(msg))
    return "We couldn't reach the server. Check your connection and try again."
  return msg || fallback
}

async function readError(res: Response, fallback: string) {
  try {
    const body = await res.json()
    return body?.error || fallback
  } catch {
    return fallback
  }
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "portfolio"
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function HomePage() {
  const { toast } = useToast()
  const [step, setStep] = useState<Step>("upload")
  const [resumeData, setResumeData] = useState<ResumeData | null>(null)
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [isUploading, setIsUploading] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [savedDraft, setSavedDraft] = useState<Draft | null>(null)
  const [device, setDevice] = useState<Device>("desktop")
  const [pdfBusy, setPdfBusy] = useState(false)
  const [tailorOpen, setTailorOpen] = useState(false)
  // Snapshot from before the last tailoring, so it can be undone in one click.
  const [tailored, setTailored] = useState<{ before: ResumeData; info: TailorInfo } | null>(null)

  /* ---------------- persistence ---------------- */

  // Offer to restore a draft from a previous visit (no auto-jump, to avoid a flash on load).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const draft = JSON.parse(raw) as Draft
      if (draft?.resumeData)
        setSavedDraft({ ...draft, resumeData: normalizeResume(draft.resumeData), settings: normalizeSettings(draft.settings) })
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    if (!resumeData) return
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ resumeData, settings, savedAt: Date.now() } satisfies Draft))
      } catch {
        // Storage full (large photo) or disabled: retry without the photo.
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ resumeData, settings: { ...settings, photo: null }, savedAt: Date.now() } satisfies Draft),
          )
        } catch {
          /* non-fatal */
        }
      }
    }, 400)
    return () => clearTimeout(t)
  }, [resumeData, settings])

  /* ---------------- navigation ---------------- */

  const goTo = useCallback((next: Step) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  const canVisit = (s: Step) => s === "upload" || !!resumeData

  const scrollToUpload = () => {
    if (step !== "upload") goTo("upload")
    setTimeout(() => document.getElementById("upload")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50)
  }

  /* ---------------- actions ---------------- */

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/parse", { method: "POST", body: formData })
      if (!res.ok) throw new Error(await readError(res, "Upload failed"))
      const result = await res.json()
      const parsed = normalizeResume(result.data)
      setResumeData(parsed)
      setSavedDraft(null)
      goTo("review")
      toast({
        variant: "success",
        title: `Nice to meet you${parsed.name ? `, ${parsed.name.split(" ")[0]}` : ""}!`,
        description: "Check what we extracted. Open the live preview any time.",
      })
    } catch (err) {
      toast({ variant: "error", title: "We couldn't read that resume", description: friendlyError(err, "Upload failed") })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDownload = async () => {
    if (!resumeData) return
    setIsDownloading(true)
    try {
      saveBlob(buildSiteZip(resumeData, settings), `${slugify(resumeData.name)}-portfolio.zip`)
      toast({ variant: "success", title: "Downloaded!", description: "Unzip it and drop the folder on any static host." })
    } catch (err) {
      toast({ variant: "error", title: "Download failed", description: friendlyError(err, "Please try again.") })
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadPdf = async () => {
    if (!resumeData) return
    setPdfBusy(true)
    try {
      const { buildResumePdf } = await import("@/lib/pdf/resume-pdf")
      const blob = await buildResumePdf(resumeData, settings)
      const suffix = tailored?.info.company ? `-${slugify(tailored.info.company)}` : ""
      saveBlob(blob, `${slugify(resumeData.name)}-resume${suffix}.pdf`)
      toast({ variant: "success", title: "Résumé PDF downloaded", description: "Text-based and ATS-friendly, with clickable links." })
    } catch (err) {
      console.error(err)
      toast({ variant: "error", title: "Couldn't create the PDF", description: friendlyError(err, "Please try again.") })
    } finally {
      setPdfBusy(false)
    }
  }

  const applyTailoring = (next: ResumeData, info: TailorInfo) => {
    if (!resumeData) return
    setTailored((t) => ({ before: t?.before ?? resumeData, info }))
    setResumeData(next)
    setTailorOpen(false)
    toast({
      variant: "success",
      title: `Tailored${info.company ? ` for ${info.company}` : ""}`,
      description: "Your site and PDF résumé now use the new copy. You can undo this from the banner.",
    })
  }

  const undoTailoring = () => {
    if (!tailored) return
    setResumeData(tailored.before)
    setTailored(null)
    toast({ title: "Tailoring undone", description: "Your original copy is back." })
  }

  const handleStartOver = () => {
    setResumeData(null)
    setTailored(null)
    setSettings(DEFAULT_SETTINGS)
    setSavedDraft(null)
    localStorage.removeItem(STORAGE_KEY)
    goTo("upload")
  }

  const restoreDraft = () => {
    if (!savedDraft) return
    setResumeData(savedDraft.resumeData)
    setSettings(savedDraft.settings)
    setSavedDraft(null)
    goTo("review")
  }

  const discardDraft = () => {
    setSavedDraft(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const pickTheme = (theme: ThemeId) => {
    setSettings((s) => ({ ...s, theme, accent: null }))
    if (resumeData) goTo("design")
    else {
      scrollToUpload()
      toast({ title: `${getTheme(theme).name} selected`, description: "Upload your resume to see it with your details." })
    }
  }

  /* ---------------- render ---------------- */

  if (step === "upload") {
    const draft = savedDraft ?? (resumeData ? { resumeData, settings, savedAt: Date.now() } : null)
    return (
      <div className="flex min-h-screen flex-col">
        <Header
          variant="landing"
          onLogoClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          onGetStarted={scrollToUpload}
        />
        <main className="flex-1">
          {draft && (
            <div className="container pt-4">
              <div className="flex animate-fade-up flex-col gap-3 rounded-2xl border border-line bg-paper-raised p-3 pl-4 shadow-card sm:flex-row sm:items-center">
                <FileClock className="hidden h-5 w-5 shrink-0 text-flame-500 sm:block" />
                <p className="flex-1 text-sm text-ink-soft">
                  <span className="font-semibold text-ink">
                    Welcome back{draft.resumeData.name ? `, ${draft.resumeData.name.split(" ")[0]}` : ""}.
                  </span>{" "}
                  You have an unfinished portfolio draft.
                </p>
                <div className="flex gap-2">
                  <button onClick={() => (savedDraft ? restoreDraft() : goTo("review"))} className="btn-primary btn-sm">
                    Continue editing <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={savedDraft ? discardDraft : handleStartOver} className="btn-ghost btn-sm" aria-label="Discard draft">
                    <X className="h-3.5 w-3.5" /> Discard
                  </button>
                </div>
              </div>
            </div>
          )}
          <Hero upload={<UploadSection onFileUpload={handleFileUpload} isUploading={isUploading} />} />
          <Stats />
          <HowItWorks />
          <Templates onPick={pickTheme} />
          <FAQ />
          <FinalCTA onStart={scrollToUpload} />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header variant="app" onLogoClick={() => goTo("upload")} />

      <div className="border-b border-line bg-paper-raised/60">
        <div className="container py-4">
          <Stepper current={step} canVisit={canVisit} onNavigate={goTo} />
        </div>
      </div>

      {tailored && (
        <div className="border-b border-flame-200 bg-flame-50">
          <div className="container flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
            <Target className="h-4 w-4 text-flame-600" />
            <span className="text-ink-soft">
              Tailored for{" "}
              <span className="font-semibold text-ink">
                {tailored.info.role || "a role"}
                {tailored.info.company ? ` at ${tailored.info.company}` : ""}
              </span>{" "}
              · match {tailored.info.score}/100
            </span>
            <span className="ml-auto flex gap-1">
              <button type="button" onClick={() => setTailorOpen(true)} className="btn-ghost btn-sm">
                Tailor again
              </button>
              <button type="button" onClick={undoTailoring} className="btn-ghost btn-sm">
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
            </span>
          </div>
        </div>
      )}

      {resumeData && (
        <TailorDialog open={tailorOpen} data={resumeData} onClose={() => setTailorOpen(false)} onApply={applyTailoring} />
      )}

      <main className={step === "design" ? "flex-1 px-4 py-6 sm:px-6 lg:px-8" : "container flex-1 py-10"}>
        {step === "review" && resumeData && (
          <div className="animate-fade-up">
            <PageTitle title="Review your details" sub="Everything below goes on your website. Edit freely, or let AI polish the wording." />
            <ReviewEditor
              data={resumeData}
              settings={settings}
              onChange={setResumeData}
              onBack={() => goTo("upload")}
              onContinue={() => goTo("design")}
              onTailor={() => setTailorOpen(true)}
            />
          </div>
        )}

        {step === "design" && resumeData && (
          <div className="mx-auto max-w-[1500px] animate-fade-up">
            <DesignStudio
              data={resumeData}
              settings={settings}
              onSettings={setSettings}
              onBack={() => goTo("review")}
              onContinue={() => goTo("launch")}
              onDownload={handleDownload}
              downloading={isDownloading}
              onDownloadPdf={handleDownloadPdf}
              pdfBusy={pdfBusy}
            />
          </div>
        )}

        {step === "launch" && resumeData && (
          <div className="animate-fade-up space-y-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="eyebrow">
                  <PartyPopper className="h-3.5 w-3.5 text-flame-500" /> Your site is ready
                </span>
                <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">
                  Looking good, {resumeData.name.split(" ")[0] || "friend"}.
                </h1>
                <p className="mt-2 text-ink-muted">
                  {getTheme(settings.theme).name} theme. Download it, then put it online in a couple of minutes.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => goTo("review")} className="btn-secondary">
                  <PenSquare className="h-4 w-4" /> Edit details
                </button>
                <button onClick={() => goTo("design")} className="btn-secondary">
                  <Palette className="h-4 w-4" /> Change design
                </button>
                <button onClick={() => setTailorOpen(true)} className="btn-secondary">
                  <Target className="h-4 w-4" /> Tailor to a job
                </button>
                <button onClick={handleDownloadPdf} disabled={pdfBusy} className="btn-secondary">
                  {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                  Résumé PDF
                </button>
                <button onClick={handleDownload} disabled={isDownloading} className="btn-accent">
                  {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  Download website
                </button>
              </div>
            </div>

            <div className="card overflow-hidden shadow-lift">
              <div className="flex items-center gap-3 border-b border-line bg-paper-sunken px-3 py-2.5">
                <span className="hidden gap-1.5 sm:flex">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-paper-raised px-3 py-1.5 text-xs text-ink-muted">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">{slugify(resumeData.name)}.netlify.app</span>
                </div>
                <DeviceToggle device={device} onChange={setDevice} />
              </div>
              <LivePreview data={resumeData} settings={settings} device={device} height="70vh" />
            </div>

            <HostingGuide />

            <div className="flex flex-wrap justify-center gap-2 pb-6">
              <button onClick={() => goTo("design")} className="btn-ghost">
                <ArrowLeft className="h-4 w-4" /> Back to design
              </button>
              <button onClick={handleStartOver} className="btn-ghost">
                <RotateCcw className="h-4 w-4" /> Start over with a new resume
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function PageTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
      <p className="mt-2 text-ink-muted">{sub}</p>
    </div>
  )
}

function HostingGuide() {
  const options = [
    {
      name: "Netlify Drop",
      time: "~1 min",
      href: "https://app.netlify.com/drop",
      steps: ["Unzip the download", "Drag the folder onto the page", "Copy your new URL"],
    },
    {
      name: "Vercel",
      time: "~2 min",
      href: "https://vercel.com/new",
      steps: ["Push the folder to a GitHub repo", "Import it on Vercel", "Hit Deploy"],
    },
    {
      name: "GitHub Pages",
      time: "~3 min",
      href: "https://pages.github.com/",
      steps: ["Create a repo named you.github.io", "Upload the unzipped files", "Enable Pages in Settings"],
    },
  ]
  return (
    <section className="card p-6 sm:p-8">
      <h2 className="text-2xl font-bold text-ink">Put it online for free</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Your download is plain HTML, CSS and JS with SEO tags and a favicon built in, so it works on any static host.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {options.map((o) => (
          <a
            key={o.name}
            href={o.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-sans font-semibold text-ink">{o.name}</h3>
              <span className="chip">{o.time}</span>
            </div>
            <ol className="mt-4 space-y-2 text-sm text-ink-muted">
              {o.steps.map((s, i) => (
                <li key={s} className="flex gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-paper-sunken text-[11px] font-semibold text-ink-soft">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-flame-600">
              Open {o.name} <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
