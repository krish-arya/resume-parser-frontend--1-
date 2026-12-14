import type { CSSProperties, ReactNode } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  FolderGit2,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  Twitter,
} from "lucide-react"
import type { ResumeData, SectionKey, SiteSettings } from "@/lib/types"
import { caseStudySlugs, initials } from "@/lib/types"
import { getTheme, readableOn } from "@/lib/site/themes"

/* ------------------------------------------------------------------ */
/* Link + icon helpers                                                 */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DOMAIN_RE = /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i

/** Only ever returns mailto:, tel:, http: or https: URLs, so user text can't inject script URLs. */
export function safeUrl(value: string | undefined | null): string | null {
  const v = (value ?? "").trim()
  if (!v) return null
  if (/^https?:\/\/\S+$/i.test(v)) return v
  if (DOMAIN_RE.test(v)) return `https://${v}`
  return null
}

export function contactHref(label: string, value: string): string | null {
  const v = value.trim()
  const l = label.toLowerCase()
  if (EMAIL_RE.test(v)) return `mailto:${v}`
  if (/phone|mobile|tel|whatsapp/.test(l) || /^\+?[\d][\d\s().-]{6,}$/.test(v)) {
    const digits = v.replace(/[^\d+]/g, "")
    return digits.length >= 7 ? `tel:${digits}` : null
  }
  if (/location|address|city/.test(l)) return null
  return safeUrl(v)
}

function contactIcon(label: string, value: string, size = 18) {
  const s = `${label} ${value}`.toLowerCase()
  if (EMAIL_RE.test(value.trim()) || s.includes("mail")) return <Mail size={size} />
  if (/phone|mobile|tel|whatsapp/.test(s)) return <Phone size={size} />
  if (s.includes("linkedin")) return <Linkedin size={size} />
  if (s.includes("github")) return <Github size={size} />
  if (s.includes("twitter") || s.includes("x.com")) return <Twitter size={size} />
  if (/location|address|city/.test(s)) return <MapPin size={size} />
  return <Globe size={size} />
}

function prettyValue(value: string) {
  return value.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "")
}

function dateRange(start?: string, end?: string) {
  return [start, end].filter((x) => x && x.trim()).join(" — ")
}

const has = (s?: string | null) => !!s && s.trim().length > 0

/* ------------------------------------------------------------------ */
/* Section model                                                       */
/* ------------------------------------------------------------------ */

interface SectionDef {
  key: SectionKey
  id: string
  nav: string
  title: string
  render: () => ReactNode
  visible: boolean
}

function Section({ id, num, title, children }: { id: string; num: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="section">
      <div className="wrap">
        <div className="section-head reveal">
          <span className="section-num">{num}</span>
          <h2 className="section-title">{title}</h2>
        </div>
        <div className="section-body">{children}</div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/** Where pages live. Differs between the downloaded site and the in-app preview. */
export interface SiteLinks {
  /** Link to the home page, optionally at a section anchor. */
  home: (anchor?: string) => string
  caseStudy: (slug: string) => string
}

export const FILE_LINKS_FROM_HOME: SiteLinks = {
  home: (anchor) => (anchor ? `#${anchor}` : "#home"),
  caseStudy: (slug) => `work/${slug}.html`,
}

export const FILE_LINKS_FROM_PAGE: SiteLinks = {
  home: (anchor) => (anchor ? `../index.html#${anchor}` : "../index.html"),
  caseStudy: (slug) => `${slug}.html`,
}

export interface PortfolioProps {
  data: ResumeData
  settings: SiteSettings
  /** URL or data URL for the portrait; resolved by the builder. */
  photoSrc: string | null
  links?: SiteLinks
}

export function SiteNav({
  name,
  nav,
  links,
}: {
  name: string
  nav: Array<{ href: string; label: string; page?: string; anchor?: string }>
  links: SiteLinks
}) {
  return (
    <header className="nav">
      <div className="wrap">
        <a href={links.home()} className="brand" data-page="">
          <span className="mark">{initials(name)}</span>
          <span>{name}</span>
        </a>
        {nav.length > 0 && (
          <>
            <button className="nav-toggle" aria-label="Open menu" aria-expanded="false">
              <Menu size={20} />
            </button>
            <ul className="nav-links">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} {...(n.page !== undefined ? { "data-page": n.page, "data-anchor": n.anchor } : {})}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </header>
  )
}

export function SiteFooter({ name, showCredit }: { name: string; showCredit: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <span>
          © <span id="year">{new Date().getFullYear()}</span> {name}
        </span>
        {showCredit && (
          <span>
            Built with{" "}
            <a href="https://launchmyfolio.vercel.app" target="_blank" rel="noopener noreferrer">
              LaunchMyFolio
            </a>
          </span>
        )}
      </div>
    </footer>
  )
}

export function PortfolioBody({ data, settings, photoSrc, links = FILE_LINKS_FROM_HOME }: PortfolioProps) {
  const name = data.name.trim() || "Your Name"
  const first = name.split(/\s+/)[0]
  const role = data.job_title?.trim() || ""
  const contacts = Object.entries(data.Contact_Info).filter(([k, v]) => has(k) && has(v))
  const email = contacts.find(([, v]) => EMAIL_RE.test(v.trim()))?.[1]?.trim()
  const socials = contacts
    .map(([k, v]) => ({ label: k, value: v, href: contactHref(k, v) }))
    .filter((c) => c.href && !c.href.startsWith("tel:"))
    .slice(0, 5)

  const on = settings.sections
  const projects = data.projects.filter((p) => has(p.title) || has(p.desc))
  const experience = data.Experience.filter((e) => has(e.Position) || has(e.Company))
  const education = data.education.filter((e) => has(e.Degree_name) || has(e.Institute_name))
  const achievements = data.Achievements.filter((a) => has(a.achievement_name) || has(a.description))
  const leadership = data.Position_of_responsibility.filter((p) => has(p.position_name) || has(p.soc_name))
  const slugs = caseStudySlugs(data.case_studies)
  const studies = data.case_studies
    .map((c, i) => ({ ...c, slug: slugs[i]! }))
    .filter((c) => has(c.title))

  const stats = [
    { n: experience.length, label: experience.length === 1 ? "Role" : "Roles" },
    { n: projects.length, label: projects.length === 1 ? "Project" : "Projects" },
    { n: data.skills.length, label: "Skills" },
    { n: achievements.length, label: achievements.length === 1 ? "Award" : "Awards" },
  ].filter((s) => s.n > 0)

  const sections: SectionDef[] = [
    {
      key: "about",
      id: "about",
      nav: "About",
      title: "About me",
      visible: on.about && (has(data.about_description) || stats.length > 0),
      render: () => (
        <div className="about-grid">
          <p className="about-text reveal">{data.about_description}</p>
          {stats.length > 0 && (
            <div className="stats reveal">
              {stats.map((s) => (
                <div key={s.label} className="stat">
                  <b>{s.n}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "skills",
      id: "skills",
      nav: "Skills",
      title: "Skills & tools",
      visible: on.skills && data.skills.length > 0,
      render: () => (
        <div className="chips reveal">
          {data.skills.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "experience",
      id: "experience",
      nav: "Experience",
      title: "Experience",
      visible: on.experience && experience.length > 0,
      render: () => (
        <div className="list">
          {experience.map((e, i) => (
            <article key={i} className="item reveal">
              <div className="item-meta">{dateRange(e.start_date, e.end_date)}</div>
              <div>
                <h3 className="item-title">{e.Position}</h3>
                {has(e.Company) && <div className="item-sub">{e.Company}</div>}
                {has(e.description) && <p className="item-desc">{e.description}</p>}
                {e.Skills.length > 0 && (
                  <div className="tags">
                    {e.Skills.map((s) => (
                      <span key={s} className="tag">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ),
    },
    {
      key: "projects",
      id: "projects",
      nav: "Projects",
      title: "Selected projects",
      visible: on.projects && projects.length > 0,
      render: () => (
        <div className="cards">
          {projects.map((p, i) => {
            const href = safeUrl(p.link)
            return (
              <article key={i} className="card reveal">
                <div className="card-icon">
                  <FolderGit2 size={22} />
                </div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                {p.tech.length > 0 && (
                  <div className="tags">
                    {p.tech.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {href && (
                  <a className="card-link" href={href} target="_blank" rel="noopener noreferrer">
                    View project <ArrowUpRight size={16} />
                  </a>
                )}
              </article>
            )
          })}
        </div>
      ),
    },
    {
      key: "case_studies",
      id: "case-studies",
      nav: "Case studies",
      title: "Case studies",
      visible: on.case_studies && studies.length > 0,
      render: () => (
        <div className="cards cs-cards">
          {studies.map((c) => (
            <a key={c.id} className="card cs-card reveal" href={links.caseStudy(c.slug)} data-page={c.slug}>
              <div className="cs-kicker">{["Case study", c.date].filter(has).join(" · ")}</div>
              <h3>{c.title}</h3>
              {has(c.summary) && <p>{c.summary}</p>}
              {c.tags.length > 0 && (
                <div className="tags">
                  {c.tags.slice(0, 5).map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <span className="card-link">
                Read the case study <ArrowRight size={16} />
              </span>
            </a>
          ))}
        </div>
      ),
    },
    {
      key: "education",
      id: "education",
      nav: "Education",
      title: "Education",
      visible: on.education && education.length > 0,
      render: () => (
        <div className="list">
          {education.map((e, i) => (
            <article key={i} className="item reveal">
              <div className="item-meta">{dateRange(e.start_date, e.end_date)}</div>
              <div>
                <h3 className="item-title">{e.Degree_name}</h3>
                {has(e.Institute_name) && <div className="item-sub">{e.Institute_name}</div>}
                {has(e.Marks) && <p className="item-desc">{e.Marks}</p>}
              </div>
            </article>
          ))}
        </div>
      ),
    },
    {
      key: "achievements",
      id: "achievements",
      nav: "Awards",
      title: "Achievements",
      visible: on.achievements && achievements.length > 0,
      render: () => (
        <div className="cards">
          {achievements.map((a, i) => (
            <article key={i} className="card reveal">
              <div className="card-icon">
                <Award size={22} />
              </div>
              <h3>{a.achievement_name}</h3>
              {has(a.institute_name) && <div className="card-sub">{a.institute_name}</div>}
              {has(a.description) && <p>{a.description}</p>}
            </article>
          ))}
        </div>
      ),
    },
    {
      key: "leadership",
      id: "leadership",
      nav: "Leadership",
      title: "Leadership",
      visible: on.leadership && leadership.length > 0,
      render: () => (
        <div className="list">
          {leadership.map((p, i) => (
            <article key={i} className="item reveal">
              <div className="item-meta">{p.soc_name}</div>
              <div>
                <h3 className="item-title">{p.position_name}</h3>
                {has(p.description) && <p className="item-desc">{p.description}</p>}
              </div>
            </article>
          ))}
        </div>
      ),
    },
  ]

  const visible = sections.filter((s) => s.visible)
  const showContact = on.contact && contacts.length > 0
  const navItems = [...visible.map((s) => ({ id: s.id, label: s.nav })), ...(showContact ? [{ id: "contact", label: "Contact" }] : [])]
  // Keep the nav compact: the most useful five.
  const navPriority = ["about", "experience", "projects", "case-studies", "contact", "skills", "education"]
  const nav = navItems
    .slice()
    .sort((a, b) => navPriority.indexOf(a.id) - navPriority.indexOf(b.id))
    .filter((n) => navPriority.includes(n.id))
    .slice(0, 5)
    .sort((a, b) => navItems.indexOf(a) - navItems.indexOf(b))

  const firstWorkSection = visible.find((s) => s.id === "projects" || s.id === "experience")

  return (
    <>
      <SiteNav name={name} nav={nav.map((n) => ({ href: `#${n.id}`, label: n.label }))} links={links} />

      <main>
        <section id="home" className="hero">
          <div className="wrap">
            <div>
              <p className="eyebrow">
                <span>Hello, I&apos;m {first}</span>
              </p>
              <h1 className="name">{name}</h1>
              {role && <p className="role">{role}</p>}
              {has(data.hero_description) && <p className="tagline">{data.hero_description}</p>}
              <div className="cta">
                {firstWorkSection && (
                  <a className="btn btn-primary" href={`#${firstWorkSection.id}`}>
                    See my work <ArrowRight size={18} />
                  </a>
                )}
                {showContact && (
                  <a className="btn btn-ghost" href={email ? `mailto:${email}` : "#contact"}>
                    Get in touch
                  </a>
                )}
              </div>
              {socials.length > 0 && (
                <div className="socials">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href!} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                      {contactIcon(s.label, s.value)}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="portrait" aria-hidden={photoSrc ? undefined : true}>
              <div className="portrait-inner">
                {photoSrc ? <img src={photoSrc} alt={`Portrait of ${name}`} /> : initials(name)}
              </div>
            </div>
          </div>
        </section>

        {visible.map((s, i) => (
          <Section key={s.key} id={s.id} num={String(i + 1).padStart(2, "0")} title={s.title}>
            {s.render()}
          </Section>
        ))}

        {showContact && (
          <section id="contact" className="section">
            <div className="wrap">
              <div className="contact-box reveal">
                <h2 className="section-title">Let&apos;s build something together.</h2>
                <p>
                  {role ? `Open to ${role.toLowerCase()} opportunities, collaborations and good conversations.` : "Open to new opportunities, collaborations and good conversations."}
                </p>
                {email && (
                  <div className="cta">
                    <a className="btn btn-primary" href={`mailto:${email}`}>
                      <Mail size={18} /> Say hello
                    </a>
                  </div>
                )}
                <div className="contact-list">
                  {contacts.map(([label, value]) => {
                    const href = contactHref(label, value)
                    const inner = (
                      <>
                        <span className="ci-icon">{contactIcon(label, value)}</span>
                        <div style={{ minWidth: 0 } as CSSProperties}>
                          <small>{label}</small>
                          <span>{prettyValue(value)}</span>
                        </div>
                      </>
                    )
                    return href ? (
                      <a
                        key={label}
                        className="contact-item"
                        href={href}
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {inner}
                      </a>
                    ) : (
                      <div key={label} className="contact-item">
                        {inner}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter name={name} showCredit={settings.showCredit} />
    </>
  )
}

/** CSS variable overrides for the chosen theme + accent. */
export function themeVars(settings: SiteSettings): Record<string, string> {
  const theme = getTheme(settings.theme)
  const accent = settings.accent ?? theme.accents[0]!
  return {
    ...theme.vars,
    "--accent": accent,
    "--on-accent": readableOn(accent),
  }
}
