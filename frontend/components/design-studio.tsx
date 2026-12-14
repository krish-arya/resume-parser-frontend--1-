"use client"

import { useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Download, FileText, ImagePlus, Loader2, Moon, Pipette, Sun, Trash2 } from "lucide-react"
import { DeviceToggle, LivePreview, ThemeThumb, type Device } from "@/components/site-preview"
import { useToast } from "@/components/toaster"
import { THEMES, getTheme } from "@/lib/site/themes"
import type { ResumeData, SectionKey, SiteSettings } from "@/lib/types"
import { cn } from "@/lib/utils"

interface DesignStudioProps {
  data: ResumeData
  settings: SiteSettings
  onSettings: (next: SiteSettings) => void
  onBack: () => void
  onContinue: () => void
  onDownload: () => void
  downloading: boolean
  onDownloadPdf: () => void
  pdfBusy: boolean
}

const SECTION_LABELS: Array<{ key: SectionKey; label: string; count: (d: ResumeData) => number }> = [
  { key: "about", label: "About", count: (d) => (d.about_description?.trim() ? 1 : 0) },
  { key: "skills", label: "Skills", count: (d) => d.skills.length },
  { key: "experience", label: "Experience", count: (d) => d.Experience.length },
  { key: "projects", label: "Projects", count: (d) => d.projects.length },
  { key: "case_studies", label: "Case studies", count: (d) => d.case_studies.length },
  { key: "education", label: "Education", count: (d) => d.education.length },
  { key: "achievements", label: "Achievements", count: (d) => d.Achievements.length },
  { key: "leadership", label: "Leadership", count: (d) => d.Position_of_responsibility.length },
  { key: "contact", label: "Contact", count: (d) => Object.keys(d.Contact_Info).length },
]

/** Centre-crop an image to a square JPEG data URL. */
async function toSquareJpeg(file: File, size = 520): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error("Couldn't read that image."))
      i.src = url
    })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = size
    const ctx = canvas.getContext("2d")!
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
    return canvas.toDataURL("image/jpeg", 0.86)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border-b border-line px-5 py-5 last:border-b-0">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

export default function DesignStudio({
  data,
  settings,
  onSettings,
  onBack,
  onContinue,
  onDownload,
  downloading,
  onDownloadPdf,
  pdfBusy,
}: DesignStudioProps) {
  const { toast } = useToast()
  const [device, setDevice] = useState<Device>("desktop")
  const photoInput = useRef<HTMLInputElement>(null)
  const theme = getTheme(settings.theme)
  const accent = settings.accent ?? theme.accents[0]!
  const update = (patch: Partial<SiteSettings>) => onSettings({ ...settings, ...patch })

  const onPhoto = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) return toast({ variant: "error", title: "Please choose an image file." })
    if (file.size > 15 * 1024 * 1024) return toast({ variant: "error", title: "That image is over 15 MB." })
    try {
      update({ photo: await toSquareJpeg(file) })
    } catch (e) {
      toast({ variant: "error", title: "Couldn't use that photo", description: e instanceof Error ? e.message : undefined })
    }
  }

  return (
    <div className="grid gap-6 pb-24 lg:grid-cols-[340px_minmax(0,1fr)]">
      {/* Controls */}
      <aside className="card h-fit overflow-hidden lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
        <Panel title={`Theme · ${THEMES.length}`}>
          <div className="grid grid-cols-2 gap-2.5">
            {THEMES.map((t) => {
              const selected = t.id === settings.theme
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update({ theme: t.id, accent: null })}
                  aria-pressed={selected}
                  className={cn(
                    "group overflow-hidden rounded-xl border-2 bg-paper-raised text-left transition-all",
                    selected ? "border-flame-500 shadow-glow" : "border-line hover:border-line-strong",
                  )}
                >
                  <ThemeThumb data={data} settings={{ ...settings, theme: t.id, accent: null }} />
                  <span className="flex items-center justify-between gap-1 px-2 py-1.5">
                    <span className="truncate text-xs font-semibold text-ink">{t.name}</span>
                    {t.dark ? <Moon className="h-3 w-3 text-ink-faint" /> : <Sun className="h-3 w-3 text-ink-faint" />}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            <span className="font-semibold text-ink">{theme.name}:</span> {theme.tagline}
          </p>
        </Panel>

        <Panel
          title="Accent colour"
          aside={
            settings.accent && (
              <button type="button" onClick={() => update({ accent: null })} className="text-xs font-medium text-flame-600 hover:underline">
                Reset
              </button>
            )
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            {theme.accents.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => update({ accent: c === theme.accents[0] ? null : c })}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full ring-offset-2 ring-offset-paper-raised transition-transform hover:scale-110",
                  accent.toLowerCase() === c.toLowerCase() && "ring-2 ring-ink",
                )}
                style={{ background: c }}
                aria-label={`Accent ${c}`}
              >
                {accent.toLowerCase() === c.toLowerCase() && <Check className="h-4 w-4 mix-blend-difference" color="white" />}
              </button>
            ))}
            <label
              className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-dashed border-line-strong text-ink-muted hover:text-ink"
              title="Custom colour"
            >
              <Pipette className="h-3.5 w-3.5" />
              <input
                type="color"
                value={accent}
                onChange={(e) => update({ accent: e.target.value })}
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label="Custom accent colour"
              />
            </label>
          </div>
        </Panel>

        <Panel title="Photo">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-paper-sunken text-ink-faint">
              {settings.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={settings.photo} alt="Your photo" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => photoInput.current?.click()} className="btn-secondary btn-sm">
                {settings.photo ? "Change" : "Upload photo"}
              </button>
              {settings.photo && (
                <button type="button" onClick={() => update({ photo: null })} className="btn-ghost btn-sm" aria-label="Remove photo">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                onPhoto(e.target.files?.[0])
                e.target.value = ""
              }}
            />
          </div>
          <p className="mt-2 text-xs text-ink-faint">Optional. Without one we show your initials. Cropped to a square.</p>
        </Panel>

        <Panel title="Sections">
          <ul className="space-y-1">
            {SECTION_LABELS.map(({ key, label, count }) => {
              const n = count(data)
              const checked = settings.sections[key]
              return (
                <li key={key}>
                  <label className={cn("flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 hover:bg-paper-sunken", n === 0 && "opacity-50")}>
                    <span className="text-sm text-ink-soft">
                      {label} <span className="text-xs text-ink-faint">{n === 0 ? "(empty)" : n > 1 ? `· ${n}` : ""}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => update({ sections: { ...settings.sections, [key]: e.target.checked } })}
                      className="peer sr-only"
                    />
                    <span className="relative h-5 w-9 rounded-full bg-line-strong transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-flame-500 peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-flame-500" />
                  </label>
                </li>
              )
            })}
          </ul>
          <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border-t border-line px-2 pt-3">
            <span className="text-sm text-ink-soft">“Built with LaunchMyFolio” credit</span>
            <input
              type="checkbox"
              checked={settings.showCredit}
              onChange={(e) => update({ showCredit: e.target.checked })}
              className="peer sr-only"
            />
            <span className="relative h-5 w-9 rounded-full bg-line-strong transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-flame-500 peer-checked:after:translate-x-4" />
          </label>
        </Panel>
      </aside>

      {/* Preview */}
      <div className="min-w-0">
        <div className="card overflow-hidden shadow-lift">
          <div className="flex items-center gap-3 border-b border-line bg-paper-sunken px-3 py-2.5">
            <span className="hidden gap-1.5 sm:flex">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </span>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-paper-raised px-3 py-1.5 text-xs text-ink-muted">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <span className="truncate">
                {(data.name || "you").toLowerCase().replace(/[^a-z0-9]+/g, "")}.dev · {theme.name}
              </span>
            </div>
            <DeviceToggle device={device} onChange={setDevice} />
          </div>
          <LivePreview data={data} settings={settings} device={device} height="calc(100vh - 15rem)" />
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/85 backdrop-blur-xl">
        <div className="container flex items-center justify-between gap-3 py-3">
          <button type="button" onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Edit details</span>
            <span className="sm:hidden">Back</span>
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onDownloadPdf} disabled={pdfBusy} className="btn-secondary" title="Download a matching PDF résumé">
              {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              <span className="hidden sm:inline">Résumé PDF</span>
            </button>
            <button type="button" onClick={onDownload} disabled={downloading} className="btn-secondary">
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span className="hidden sm:inline">Website</span>
            </button>
            <button type="button" onClick={onContinue} className="btn-accent">
              Launch it <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
