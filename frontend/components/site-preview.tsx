"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Laptop, Loader2, Smartphone, Tablet } from "lucide-react"
import { buildPreviewHtml, type SitePage } from "@/lib/site/build"
import type { ResumeData, SiteSettings } from "@/lib/types"
import { cn } from "@/lib/utils"

export type Device = "desktop" | "tablet" | "mobile"

export const DEVICES: Array<{ id: Device; label: string; icon: typeof Laptop; width: number | null }> = [
  { id: "desktop", label: "Desktop", icon: Laptop, width: null },
  { id: "tablet", label: "Tablet", icon: Tablet, width: 820 },
  { id: "mobile", label: "Mobile", icon: Smartphone, width: 390 },
]

/** Debounce a value so rapid edits don't re-render the iframe on every keystroke. */
function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export function DeviceToggle({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  return (
    <div className="flex rounded-lg border border-line bg-paper-raised p-0.5" role="group" aria-label="Preview size">
      {DEVICES.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => onChange(d.id)}
          aria-pressed={device === d.id}
          title={d.label}
          className={cn(
            "rounded-md p-1.5 transition-colors",
            device === d.id ? "bg-ink text-white" : "text-ink-muted hover:bg-paper-sunken hover:text-ink",
          )}
        >
          <d.icon className="h-4 w-4" />
          <span className="sr-only">{d.label}</span>
        </button>
      ))}
    </div>
  )
}

interface LivePreviewProps {
  data: ResumeData
  settings: SiteSettings
  device?: Device
  className?: string
  /** Height of the iframe viewport. */
  height?: string
  debounceMs?: number
  /** Open a specific page (e.g. a case study). Clicks inside the preview can still navigate. */
  page?: SitePage
}

/**
 * Renders the portfolio exactly as it will be downloaded, into a sandboxed iframe.
 * Keeps the scroll position when the content or theme changes.
 */
export function LivePreview({
  data,
  settings,
  device = "desktop",
  className,
  height = "72vh",
  debounceMs = 250,
  page: requestedPage,
}: LivePreviewProps) {
  const dData = useDebounced(data, debounceMs)
  const dSettings = useDebounced(settings, 60)
  const [page, setPage] = useState<SitePage>(requestedPage ?? { kind: "home" })
  const html = useMemo(() => buildPreviewHtml(dData, dSettings, page), [dData, dSettings, page])
  const frameRef = useRef<HTMLIFrameElement>(null)
  const scrollY = useRef(0)
  const pendingAnchor = useRef<string | null>(null)
  const [loading, setLoading] = useState(true)
  const width = DEVICES.find((d) => d.id === device)!.width
  const pageKey = page.kind === "case" ? page.slug : ""

  // Follow page requests from outside (e.g. "Preview page" in the editor).
  const requestedKey = requestedPage ? (requestedPage.kind === "case" ? requestedPage.slug : "") : null
  useEffect(() => {
    if (requestedKey === null) return
    scrollY.current = 0
    setPage(requestedKey ? { kind: "case", slug: requestedKey } : { kind: "home" })
  }, [requestedKey])


  return (
    <div className={cn("relative bg-paper-sunken", device !== "desktop" && "px-3 py-5", className)}>
      <div
        className={cn(
          "relative mx-auto overflow-hidden bg-white transition-[max-width] duration-300 ease-out",
          device !== "desktop" && "rounded-[22px] border-[6px] border-ink shadow-lift",
        )}
        style={{ maxWidth: width ? `${width}px` : "100%" }}
      >
        {loading && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-paper-raised/70">
            <Loader2 className="h-6 w-6 animate-spin text-flame-500" />
          </div>
        )}
        <iframe
          ref={frameRef}
          srcDoc={html}
          title="Live portfolio preview"
          className="block w-full border-0"
          style={{ height }}
          sandbox="allow-scripts allow-same-origin allow-popups"
          onLoad={() => {
            setLoading(false)
            const win = frameRef.current?.contentWindow
            if (!win) return
            const doc = win.document
            const anchor = pendingAnchor.current && doc.getElementById(pendingAnchor.current)
            pendingAnchor.current = null
            if (anchor || scrollY.current) {
              // Reveal animations would hide content we jump past; show it immediately.
              doc.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"))
              if (anchor) anchor.scrollIntoView()
              else win.scrollTo(0, scrollY.current)
            }
            // Multi-page navigation: the preview is one document, so swap pages ourselves.
            doc.addEventListener("click", (e) => {
              const a = (e.target as Element | null)?.closest?.("a[data-page]") as HTMLAnchorElement | null
              if (!a) return
              const target = a.dataset.page ?? ""
              const to = a.dataset.anchor ?? null
              if (target === pageKey) return // same page: let the in-page anchor work
              e.preventDefault()
              scrollY.current = 0
              pendingAnchor.current = to
              setPage(target ? { kind: "case", slug: target } : { kind: "home" })
            })
            // Remember where the user is, so the next re-render lands in the same place.
            win.addEventListener("scroll", () => (scrollY.current = win.scrollY), { passive: true })
          }}
        />
      </div>
    </div>
  )
}

/** A scaled-down, non-interactive render of a theme, used as a thumbnail. */
export function ThemeThumb({
  data,
  settings,
  className,
  viewport = 1280,
  aspect = 0.62,
}: {
  data: ResumeData
  settings: SiteSettings
  className?: string
  viewport?: number
  aspect?: number
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [mounted, setMounted] = useState(false)
  const html = useMemo(() => (mounted ? buildPreviewHtml(data, settings) : ""), [mounted, data, settings])

  useEffect(() => {
    setMounted(true)
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setScale(entry!.contentRect.width / viewport))
    ro.observe(el)
    return () => ro.disconnect()
  }, [viewport])

  return (
    <div ref={boxRef} className={cn("relative w-full overflow-hidden bg-paper-sunken", className)} style={{ aspectRatio: `1 / ${aspect}` }}>
      {mounted && scale > 0 && (
        <iframe
          srcDoc={html}
          title=""
          aria-hidden
          tabIndex={-1}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: viewport, height: viewport * aspect, transform: `scale(${scale})` }}
        />
      )}
    </div>
  )
}
