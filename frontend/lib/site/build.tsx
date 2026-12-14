import { renderToStaticMarkup } from "react-dom/server"
import type { CaseStudy, ResumeData, SiteSettings } from "@/lib/types"
import { caseStudySlugs, initials } from "@/lib/types"
import { BASE_CSS, SITE_JS } from "@/lib/site/base-css"
import { fontsHref, getTheme } from "@/lib/site/themes"
import {
  FILE_LINKS_FROM_HOME,
  FILE_LINKS_FROM_PAGE,
  PortfolioBody,
  themeVars,
  type SiteLinks,
} from "@/lib/site/portfolio"
import { CaseStudyBody } from "@/lib/site/case-study"
import { stripInline } from "@/lib/site/markdown"
import { createZip, type ZipEntry } from "@/lib/site/zip"

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

// Applied after every theme so a theme's desktop grid can never break the mobile layout.
const RESPONSIVE_GUARD = `@media (max-width:900px){.hero .wrap,.about-grid{grid-template-columns:1fr}.item{grid-template-columns:1fr;gap:6px}}`

function cssFor(settings: SiteSettings) {
  const theme = getTheme(settings.theme)
  const vars = Object.entries(themeVars(settings))
    .map(([k, v]) => `${k}:${v}`)
    .join(";")
  return `:root{${vars};color-scheme:${theme.dark ? "dark" : "light"}}\n${BASE_CSS}\n/* theme: ${theme.id} */\n${theme.css}\n${RESPONSIVE_GUARD}`
}

function faviconDataUri(name: string, accent: string, fg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${accent}"/><text x="32" y="41" font-family="Arial,sans-serif" font-size="26" font-weight="700" text-anchor="middle" fill="${fg}">${esc(initials(name))}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** Which page to render. */
export type SitePage = { kind: "home" } | { kind: "case"; slug: string }

interface RenderOptions {
  /** inline: one self-contained document (preview). files: linked styles.css + script.js (download). */
  mode: "inline" | "files"
  page: SitePage
  /** Links used inside the page. */
  links: SiteLinks
  /** Prefix to reach the site root from this page ("" or "../"). */
  root: string
}

function findStudy(data: ResumeData, slug: string): CaseStudy | undefined {
  const slugs = caseStudySlugs(data.case_studies)
  const i = slugs.indexOf(slug)
  return i >= 0 ? data.case_studies[i] : undefined
}

function renderDocument(data: ResumeData, settings: SiteSettings, { mode, page, links, root }: RenderOptions) {
  const theme = getTheme(settings.theme)
  const vars = themeVars(settings)
  const name = data.name.trim() || "Portfolio"
  const study = page.kind === "case" ? findStudy(data, page.slug) : undefined

  let title = data.job_title?.trim() ? `${name} — ${data.job_title.trim()}` : name
  let description =
    data.hero_description?.trim() || data.about_description?.trim().slice(0, 160) || `Portfolio of ${name}`
  let body: string
  let ogType = "website"

  if (study) {
    title = `${study.title.trim() || "Case study"} — ${name}`
    description = stripInline(study.summary.trim() || study.body.trim().slice(0, 160)) || description
    ogType = "article"
    body = renderToStaticMarkup(<CaseStudyBody data={data} settings={settings} study={study} links={links} />)
  } else {
    const photoSrc = settings.photo ? (mode === "inline" ? settings.photo : `${root}photo.jpg`) : null
    body = renderToStaticMarkup(<PortfolioBody data={data} settings={settings} photoSrc={photoSrc} links={links} />)
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="${esc(vars["--bg"] ?? "#ffffff")}">
<meta name="generator" content="LaunchMyFolio">
<link rel="icon" href="${faviconDataUri(name, vars["--accent"]!, vars["--on-accent"]!)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontsHref(theme)}">
<script>document.documentElement.className+=' js'</script>
${mode === "inline" ? `<style>${cssFor(settings)}</style>` : `<link rel="stylesheet" href="${root}styles.css">`}
</head>
<body class="t-${theme.id}${study ? " page-post" : ""}">
${body}
${mode === "inline" ? `<script>${SITE_JS}</script>` : `<script src="${root}script.js" defer></script>`}
</body>
</html>`

  return html
}

/** Links inside the preview iframe; the preview intercepts clicks on [data-page]. */
const PREVIEW_LINKS: SiteLinks = {
  home: (anchor) => `#${anchor ?? "home"}`,
  caseStudy: (slug) => `#case-study-${slug}`,
}

/** One self-contained HTML document, for the live preview iframe. */
export function buildPreviewHtml(data: ResumeData, settings: SiteSettings, page: SitePage = { kind: "home" }) {
  if (page.kind === "case" && !findStudy(data, page.slug)) page = { kind: "home" }
  return renderDocument(data, settings, { mode: "inline", page, links: PREVIEW_LINKS, root: "" })
}

function dataUrlToBytes(dataUrl: string): Uint8Array | null {
  const m = /^data:image\/[a-z+]+;base64,(.+)$/i.exec(dataUrl)
  if (!m) return null
  const bin = atob(m[1]!)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

const README = (name: string, pages: string[]) => `# ${name} — portfolio

Generated with LaunchMyFolio (https://launchmyfolio.vercel.app).

## Put it online (free)

- Netlify Drop: open https://app.netlify.com/drop and drag this folder onto the page.
- Vercel: push this folder to a GitHub repo, then import it at https://vercel.com/new.
- GitHub Pages: create a repo called <username>.github.io, upload these files, and enable Pages in Settings.

## What's inside

- index.html: your portfolio
${pages.map((p) => `- ${p}: case study page`).join("\n")}${pages.length ? "\n" : ""}- styles.css: colours, fonts and layout (theme variables are at the top)
- script.js: mobile menu, scroll animations and active nav links
`

/** Zip of a ready-to-host static site: home page plus one page per case study. */
export function buildSiteZip(data: ResumeData, settings: SiteSettings): Blob {
  const enc = new TextEncoder()
  const home = renderDocument(data, settings, {
    mode: "files",
    page: { kind: "home" },
    links: FILE_LINKS_FROM_HOME,
    root: "",
  })
  const slugs = caseStudySlugs(data.case_studies)
  const pages = data.case_studies
    .map((c, i) => ({ c, slug: slugs[i]! }))
    .filter(({ c }) => settings.sections.case_studies && c.title.trim())
    .map(({ slug }) => ({
      path: `work/${slug}.html`,
      html: renderDocument(data, settings, {
        mode: "files",
        page: { kind: "case", slug },
        links: FILE_LINKS_FROM_PAGE,
        root: "../",
      }),
    }))

  const files: ZipEntry[] = [
    { path: "index.html", data: enc.encode(home) },
    ...pages.map((p) => ({ path: p.path, data: enc.encode(p.html) })),
    { path: "styles.css", data: enc.encode(cssFor(settings)) },
    { path: "script.js", data: enc.encode(SITE_JS.trim() + "\n") },
    { path: "README.md", data: enc.encode(README(data.name.trim() || "My", pages.map((p) => p.path))) },
  ]
  if (settings.photo) {
    const bytes = dataUrlToBytes(settings.photo)
    if (bytes) files.push({ path: "photo.jpg", data: bytes })
  }
  return createZip(files)
}
