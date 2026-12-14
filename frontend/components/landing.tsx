"use client"

import type { ReactNode } from "react"
import { ArrowRight, FileUp, Palette, Plus, Sparkles, PenSquare, Star } from "lucide-react"
import { ThemeThumb } from "@/components/site-preview"
import { THEMES } from "@/lib/site/themes"
import { SAMPLE_RESUME } from "@/lib/site/sample"
import { DEFAULT_SETTINGS, type ThemeId } from "@/lib/types"

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero({ upload }: { upload: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-12rem] h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-flame-200/40 blur-3xl" />

      <div className="container relative grid items-center gap-12 pb-20 pt-12 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="animate-fade-up">
          <span className="eyebrow">
            <span className="flex -space-x-1">
              {["bg-flame-400", "bg-sky-400", "bg-emerald-400"].map((c) => (
                <span key={c} className={`h-4 w-4 rounded-full ring-2 ring-paper-raised ${c}`} />
              ))}
            </span>
            Used by 1,500+ students &amp; early-career pros
          </span>

          <h1 className="mt-6 text-[2.75rem] font-extrabold leading-[1.02] text-ink sm:text-6xl lg:text-[4.25rem]">
            Your resume,
            <br />
            <span className="text-gradient">launched</span> as a portfolio.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
            Drop in your PDF resume. Our AI pulls out your experience, projects and skills, and turns them into a
            polished personal website you can edit, preview and download in under a minute.
          </p>

          <ul className="mt-8 grid max-w-lg gap-3 text-sm text-ink-soft sm:grid-cols-2">
            {[
              "No sign-up, no code",
              "Edit anything the AI extracted",
              "8 themes, live preview",
              "Download & host anywhere",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-flame-100 text-flame-600">
                  <Star className="h-3 w-3 fill-current" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-fade-up [animation-delay:120ms]">{upload}</div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

export function Stats() {
  const stats = [
    { value: "1,500+", label: "people have used it" },
    { value: "< 60s", label: "from PDF to website" },
    { value: String(THEMES.length), label: "designer themes" },
    { value: "Free", label: "no account needed" },
  ]
  return (
    <section className="border-y border-line bg-paper-raised">
      <div className="container grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-8 text-center">
            <p className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-flame-600">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-ink sm:text-[2.6rem] sm:leading-[1.1]">{title}</h2>
      {sub && <p className="mt-4 text-lg text-ink-muted">{sub}</p>}
    </div>
  )
}

export function HowItWorks() {
  const steps = [
    { icon: FileUp, title: "Upload your resume", body: "Drop in your PDF, one page or five. It's read in memory and never stored." },
    { icon: Sparkles, title: "AI does the reading", body: "Claude reads every page and column, then structures your roles, projects, awards and links." },
    { icon: PenSquare, title: "Review & polish", body: "Fix anything the AI got wrong, tailor your copy to a job description, and draft case studies for your best work." },
    { icon: Palette, title: "Design it, ship it", body: "Pick from 8 themes, tweak colours and sections with a live preview, then download a ready-to-host site and a matching PDF résumé." },
  ]
  return (
    <section id="how-it-works" className="scroll-mt-20 py-24">
      <div className="container">
        <SectionHeading
          eyebrow="How it works"
          title="From PDF to personal website in four steps"
          sub="You already wrote the content once. We handle the design and the code."
        />
        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="card group relative p-6 transition-shadow hover:shadow-lift">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-flame-50 text-flame-600 transition-colors group-hover:bg-flame-500 group-hover:text-white">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-4xl font-bold text-line-strong">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Templates                                                           */
/* ------------------------------------------------------------------ */

export function BrowserFrame({ children, url = "yourname.dev" }: { children: ReactNode; url?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-paper-raised">
      <div className="flex items-center gap-2 border-b border-line bg-paper-sunken px-3 py-2">
        <span className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto truncate rounded-md bg-paper-raised px-3 py-0.5 text-[10px] text-ink-faint">{url}</span>
        <span className="w-6" />
      </div>
      {children}
    </div>
  )
}

export function Templates({ onPick }: { onPick: (theme: ThemeId) => void }) {
  return (
    <section id="templates" className="scroll-mt-20 border-y border-line bg-paper-sunken/60 py-24">
      <div className="container">
        <SectionHeading
          eyebrow={`${THEMES.length} themes`}
          title="Pick a look. Make it yours."
          sub="Every theme is responsive, accessible and exports as clean HTML, CSS and JS. Switch any time, change the accent colour, add your photo."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onPick(t.id)}
              className="card group flex flex-col overflow-hidden p-2.5 text-left transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <BrowserFrame url={`alexmorgan.dev`}>
                <ThemeThumb data={SAMPLE_RESUME} settings={{ ...DEFAULT_SETTINGS, theme: t.id }} />
              </BrowserFrame>
              <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-ink">{t.name}</h3>
                  <span className="flex -space-x-1">
                    {t.accents.slice(0, 4).map((c) => (
                      <span key={c} className="h-4 w-4 rounded-full ring-2 ring-paper-raised" style={{ background: c }} />
                    ))}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{t.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-flame-600">
                  Use {t.name} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQS = [
  {
    q: "Is my resume stored anywhere?",
    a: "No. Your PDF is read in memory and sent to our AI provider (Anthropic) only to extract its content. We never save it. Your edits are kept in your own browser, and your website is built in your browser too.",
  },
  {
    q: "What kind of resume works best?",
    a: "Any PDF: one page or several, single or multi-column, exported from Word, Google Docs, LaTeX or Canva. Our AI reads the whole document, layout included.",
  },
  {
    q: "What if the AI gets something wrong?",
    a: "You land on a review screen where you can edit every field, with a live preview beside it. Stuck on wording? Hit “Improve with AI” on your headline, bio, roles or projects.",
  },
  {
    q: "Can it tailor my resume to a specific job?",
    a: "Yes. Paste a job description and you get a match score, the requirements you clearly meet, the gaps to address, and suggested rewrites of your headline, bio, roles and projects. You pick which ones to apply, and nothing is invented. Then download a tailored PDF résumé alongside your site.",
  },
  {
    q: "What are case studies?",
    a: "Long-form pages about your best projects: the problem, what you did, and the result. Each one gets its own page on your site, linked from your portfolio. AI can draft one from a project and your notes, and it marks any missing details in [brackets] for you to fill in.",
  },
  {
    q: "How do I put my portfolio online?",
    a: "Download the ZIP, unzip it, and drag the folder onto Netlify Drop, Vercel or GitHub Pages. It's plain HTML, CSS and JS, so it runs anywhere and you can tweak the code yourself.",
  },
  {
    q: "Can I switch templates later?",
    a: "Yes, instantly. Themes, accent colours, your photo and which sections show can all be changed in the Design step, and the preview updates live. Your edits are kept.",
  },
  {
    q: "Does it cost anything?",
    a: "No. LaunchMyFolio is free and doesn't require an account.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 py-24">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-flame-600">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold text-ink sm:text-[2.6rem] sm:leading-[1.1]">Questions, answered</h2>
          <p className="mt-4 text-ink-muted">
            Something else on your mind?{" "}
            <a
              href="https://github.com/krish-arya/resume-parser-frontend--1-/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline underline-offset-4 hover:text-flame-600"
            >
              Open an issue
            </a>
            .
          </p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md text-left font-semibold text-ink">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-ink-muted transition-transform group-open:rotate-45 group-open:border-flame-300 group-open:text-flame-600">
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="mt-3 pr-12 leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Final CTA                                                           */
/* ------------------------------------------------------------------ */

export function FinalCTA({ onStart }: { onStart: () => void }) {
  return (
    <section className="container pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-16 text-center text-white sm:px-12">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-flame-500/30 blur-3xl" />
        <h2 className="relative text-3xl font-bold sm:text-5xl">Ready to launch your folio?</h2>
        <p className="relative mx-auto mt-4 max-w-lg text-white/70">
          It takes less time than writing a cover letter. Seriously.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={onStart} className="btn-accent btn-lg">
            Upload my resume <ArrowRight className="h-4 w-4" />
          </button>
          <a href="#templates" className="btn btn-lg border border-white/20 text-white hover:bg-white/10">
            <Palette className="h-4 w-4" /> See templates
          </a>
        </div>
      </div>
    </section>
  )
}
