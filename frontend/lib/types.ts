// Shape of the parsed résumé returned by /api/parse. Field names mirror the
// original Flask backend so old drafts keep loading.

export interface EducationItem {
  Institute_name: string
  Degree_name: string
  Marks: string
  start_date?: string
  end_date?: string
}

export interface ProjectItem {
  title: string
  desc: string
  tech: string[]
  link?: string
}

export interface ExperienceItem {
  Company: string
  Position: string
  Skills: string[]
  start_date?: string
  end_date?: string
  description?: string
}

export interface AchievementItem {
  achievement_name: string
  institute_name: string
  description: string
}

export interface ResponsibilityItem {
  position_name: string
  soc_name: string
  description: string
}

export interface CaseStudy {
  /** Stable id for React keys and editing; never shown. */
  id: string
  title: string
  /** One or two sentences shown on the card and under the page title. */
  summary: string
  role?: string
  date?: string
  tags: string[]
  link?: string
  /** Light markdown: ## headings, - bullets, 1. lists, > quotes, **bold**, *italic*, [links](https://…). */
  body: string
}

export interface ResumeData {
  name: string
  job_title?: string
  hero_description?: string
  about_description?: string
  skills: string[]
  education: EducationItem[]
  projects: ProjectItem[]
  Experience: ExperienceItem[]
  Achievements: AchievementItem[]
  Position_of_responsibility: ResponsibilityItem[]
  Contact_Info: Record<string, string>
  /** Long-form pages written in the app (not parsed from the résumé). */
  case_studies: CaseStudy[]
}

export type ThemeId =
  | "professional"
  | "futuristic"
  | "playful"
  | "minimal"
  | "editorial"
  | "bento"
  | "terminal"
  | "aurora"

/** @deprecated kept as an alias while older code migrates */
export type PortfolioStyle = ThemeId

export type SectionKey =
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "case_studies"
  | "education"
  | "achievements"
  | "leadership"
  | "contact"

export interface SiteSettings {
  theme: ThemeId
  /** Hex colour overriding the theme's accent, or null for the theme default. */
  accent: string | null
  /** Square JPEG data URL, or null to show initials. */
  photo: string | null
  sections: Record<SectionKey, boolean>
  showCredit: boolean
}

export const DEFAULT_SETTINGS: SiteSettings = {
  theme: "professional",
  accent: null,
  photo: null,
  sections: {
    about: true,
    skills: true,
    experience: true,
    projects: true,
    case_studies: true,
    education: true,
    achievements: true,
    leadership: true,
    contact: true,
  },
  showCredit: true,
}

export function normalizeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  const r = raw ?? {}
  return {
    ...DEFAULT_SETTINGS,
    ...r,
    sections: { ...DEFAULT_SETTINGS.sections, ...(r.sections ?? {}) },
  }
}

export type Step = "upload" | "review" | "design" | "launch"

/** Fill in any missing arrays/objects so the UI never has to null-check. */
export function normalizeResume(raw: Partial<ResumeData> | null | undefined): ResumeData {
  const r = raw ?? {}
  return {
    name: r.name ?? "",
    job_title: r.job_title ?? "",
    hero_description: r.hero_description ?? "",
    about_description: r.about_description ?? "",
    skills: Array.isArray(r.skills) ? r.skills : [],
    education: Array.isArray(r.education) ? r.education : [],
    projects: Array.isArray(r.projects) ? r.projects.map((p) => ({ ...p, tech: p.tech ?? [] })) : [],
    Experience: Array.isArray(r.Experience) ? r.Experience.map((e) => ({ ...e, Skills: e.Skills ?? [] })) : [],
    Achievements: Array.isArray(r.Achievements) ? r.Achievements : [],
    Position_of_responsibility: Array.isArray(r.Position_of_responsibility) ? r.Position_of_responsibility : [],
    Contact_Info: r.Contact_Info && typeof r.Contact_Info === "object" ? r.Contact_Info : {},
    case_studies: Array.isArray(r.case_studies)
      ? r.case_studies.map((c) => ({ ...c, id: c.id || newId(), tags: c.tags ?? [], body: c.body ?? "", summary: c.summary ?? "" }))
      : [],
  }
}

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}

export function slugify(text: string, fallback = "page") {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || fallback
  )
}

/** Unique, URL-safe slugs for each case study, in order. */
export function caseStudySlugs(list: CaseStudy[]): string[] {
  const seen = new Set<string>()
  return list.map((c) => {
    const base = slugify(c.title, "case-study")
    let slug = base
    for (let i = 2; seen.has(slug); i++) slug = `${base}-${i}`
    seen.add(slug)
    return slug
  })
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]!.toUpperCase())
      .join("") || "LM"
  )
}
