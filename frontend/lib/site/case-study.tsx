import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react"
import type { CaseStudy, ResumeData, SiteSettings } from "@/lib/types"
import { caseStudySlugs } from "@/lib/types"
import { safeUrl, SiteFooter, SiteNav, type SiteLinks } from "@/lib/site/portfolio"
import { Markdown } from "@/lib/site/markdown"

const has = (s?: string | null) => !!s && s.trim().length > 0

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Rough reading time at ~220 words per minute. */
export function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export interface CaseStudyPageProps {
  data: ResumeData
  settings: SiteSettings
  study: CaseStudy
  links: SiteLinks
}

/** A standalone long-form page for one case study, sharing the portfolio's theme. */
export function CaseStudyBody({ data, settings, study, links }: CaseStudyPageProps) {
  const name = data.name.trim() || "Your Name"
  const slugs = caseStudySlugs(data.case_studies)
  const list = data.case_studies.map((c, i) => ({ ...c, slug: slugs[i]! })).filter((c) => has(c.title))
  const index = list.findIndex((c) => c.id === study.id)
  const next = list.length > 1 ? list[(index + 1) % list.length] : undefined
  const email = Object.values(data.Contact_Info).find((v) => EMAIL_RE.test(v.trim()))?.trim()
  const link = safeUrl(study.link)
  const minutes = readingMinutes(study.body)

  const meta = [
    has(study.role) && { label: "Role", value: study.role! },
    has(study.date) && { label: "When", value: study.date! },
    study.tags.length > 0 && { label: "Stack", value: study.tags.join(", ") },
  ].filter(Boolean) as Array<{ label: string; value: string }>

  return (
    <>
      <SiteNav
        name={name}
        links={links}
        nav={[
          { href: links.home("case-studies"), label: "All case studies", page: "", anchor: "case-studies" },
          { href: links.home("contact"), label: "Contact", page: "", anchor: "contact" },
        ]}
      />

      <main className="post">
        <section className="post-head">
          <div className="wrap post-wrap">
            <a className="post-back" href={links.home("case-studies")} data-page="" data-anchor="case-studies">
              <ArrowLeft size={16} /> Back to {name.split(/\s+/)[0]}&apos;s portfolio
            </a>
            <p className="post-kicker">
              Case study · {minutes} min read
            </p>
            <h1 className="post-title">{study.title || "Untitled case study"}</h1>
            {has(study.summary) && <p className="post-summary">{study.summary}</p>}
            {(meta.length > 0 || link) && (
              <dl className="post-meta">
                {meta.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
                {link && (
                  <div>
                    <dt>Link</dt>
                    <dd>
                      <a href={link} target="_blank" rel="noopener noreferrer">
                        {link.replace(/^https?:\/\//, "").replace(/\/$/, "")} <ArrowUpRight size={14} />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </section>

        <section className="post-content">
          <div className="wrap post-wrap">
            <article className="prose">
              {has(study.body) ? <Markdown source={study.body} /> : <p>This case study is still being written.</p>}
            </article>
          </div>
        </section>

        <section className="post-foot">
          <div className="wrap post-wrap">
            {next && next.id !== study.id && (
              <a className="post-next" href={links.caseStudy(next.slug)} data-page={next.slug}>
                <small>Next case study</small>
                <span>
                  {next.title} <ArrowRight size={18} />
                </span>
              </a>
            )}
            <div className="post-cta">
              <p>Like what you see?</p>
              <div className="cta">
                {email ? (
                  <a className="btn btn-primary" href={`mailto:${email}`}>
                    <Mail size={18} /> Get in touch
                  </a>
                ) : (
                  <a className="btn btn-primary" href={links.home("contact")} data-page="" data-anchor="contact">
                    Get in touch
                  </a>
                )}
                <a className="btn btn-ghost" href={links.home()} data-page="">
                  See the full portfolio
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter name={name} showCredit={settings.showCredit} />
    </>
  )
}
