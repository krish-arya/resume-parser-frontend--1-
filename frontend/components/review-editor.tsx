"use client"

import type React from "react"
import { useId, useState } from "react"
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
  User,
  Wrench,
  AtSign,
  ChevronDown,
  Award,
  Users,
  Eye,
  EyeOff,
  X,
  BookOpen,
  Loader2,
  Wand2,
  Target,
  PanelRightOpen,
} from "lucide-react"
import TagInput from "@/components/tag-input"
import AIButton from "@/components/ai-button"
import { DeviceToggle, LivePreview, type Device } from "@/components/site-preview"
import { useToast } from "@/components/toaster"
import type { SitePage } from "@/lib/site/build"
import type {
  CaseStudy,
  AchievementItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResponsibilityItem,
  ResumeData,
  SiteSettings,
} from "@/lib/types"
import { caseStudySlugs, initials, newId } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ReviewEditorProps {
  data: ResumeData
  settings: SiteSettings
  onChange: (next: ResumeData) => void
  onBack: () => void
  onContinue: () => void
  onTailor: () => void
}

const SECTIONS = [
  { id: "basics", label: "Basics", icon: User },
  { id: "contact", label: "Contact", icon: AtSign },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "case_studies", label: "Case studies", icon: BookOpen },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "achievements", label: "Awards", icon: Award },
  { id: "leadership", label: "Leadership", icon: Users },
] as const

const CONTACT_PRESETS = ["Email", "Phone", "LinkedIn", "GitHub", "Location", "Website"]

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Field({
  label,
  hint,
  action,
  children,
  className,
}: {
  label: string
  hint?: string
  action?: React.ReactNode
  children: (id: string) => React.ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <div className={className}>
      <div className="flex min-h-[26px] items-end justify-between gap-2">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        {action && <span className="mb-1">{action}</span>}
      </div>
      {children(id)}
      {hint && <p className="mt-1.5 text-xs text-ink-faint">{hint}</p>}
    </div>
  )
}

function SectionCard({
  id,
  icon: Icon,
  title,
  description,
  count,
  onAdd,
  addLabel,
  children,
}: {
  id: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  count?: number
  onAdd?: () => void
  addLabel?: string
  children: React.ReactNode
}) {
  return (
    <section id={`section-${id}`} className="card scroll-mt-28 p-5 sm:p-7">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper-sunken text-ink-soft">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-ink">
              {title}
              {count !== undefined && <span className="chip px-2 py-0 text-[11px]">{count}</span>}
            </h2>
            <p className="text-sm text-ink-muted">{description}</p>
          </div>
        </div>
        {onAdd && (
          <button type="button" onClick={onAdd} className="btn-secondary btn-sm">
            <Plus className="h-3.5 w-3.5" /> {addLabel ?? "Add"}
          </button>
        )}
      </header>
      {children}
    </section>
  )
}

function ItemShell({
  title,
  subtitle,
  index,
  total,
  onMove,
  onRemove,
  children,
  defaultOpen = true,
}: {
  title: string
  subtitle?: string
  index: number
  total: number
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-xl border border-line bg-paper/60 transition-colors focus-within:border-line-strong">
      <div className="flex items-center gap-2 py-2 pl-4 pr-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 text-left"
          aria-expanded={open}
        >
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-faint transition-transform", !open && "-rotate-90")} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{title}</span>
            {subtitle && <span className="block truncate text-xs text-ink-muted">{subtitle}</span>}
          </span>
        </button>
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="btn-ghost p-2 disabled:opacity-30"
            aria-label="Move up"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="btn-ghost p-2 disabled:opacity-30"
            aria-label="Move down"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="btn-ghost p-2 hover:bg-red-50 hover:text-red-600"
            aria-label="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {open && <div className="grid gap-4 border-t border-line px-4 pb-4 pt-4 sm:grid-cols-2">{children}</div>}
    </div>
  )
}

function EmptyState({ label, onAdd }: { label: string; onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-line py-8 text-sm text-ink-muted transition-colors hover:border-flame-300 hover:bg-flame-50/50 hover:text-ink"
    >
      <Plus className="mb-1 h-5 w-5" />
      Nothing here yet. {label}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* List helpers                                                        */
/* ------------------------------------------------------------------ */

function move<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target]!, next[index]!]
  return next
}

function patchAt<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

/** Placeholders the AI leaves for the author, like "[add how many users signed up]". */
function countPlaceholders(text: string) {
  return (text.match(/\[[^\]\n]{3,}\](?!\()/g) ?? []).length
}

const NEW_STUDY = (): CaseStudy => ({ id: newId(), title: "", summary: "", role: "", date: "", tags: [], link: "", body: "" })

function CaseStudyDrafter({
  data,
  onDraft,
}: {
  data: ResumeData
  onDraft: (study: CaseStudy) => void
}) {
  const { toast } = useToast()
  const projects = data.projects.filter((p) => p.title.trim())
  const [projectIndex, setProjectIndex] = useState(projects.length ? "0" : "none")
  const [notes, setNotes] = useState("")
  const [busy, setBusy] = useState(false)
  const project = projectIndex === "none" ? null : projects[Number(projectIndex)]

  const run = async () => {
    setBusy(true)
    try {
      const res = await fetch("/api/case-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: project ? { title: project.title, desc: project.desc, tech: project.tech, link: project.link } : undefined,
          notes,
          person: { name: data.name, role: data.job_title },
        }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || "AI request failed")
      const st = body.study as Omit<CaseStudy, "id" | "date" | "link">
      onDraft({ ...st, id: newId(), date: "", link: project?.link ?? "" })
      setNotes("")
      const left = countPlaceholders(st.body)
      toast({
        variant: "success",
        title: "Case study drafted",
        description: left ? `Fill in the ${left} [bracketed] detail${left === 1 ? "" : "s"} to make it yours.` : "Give it a read and make it yours.",
      })
    } catch (err) {
      toast({ variant: "error", title: "AI couldn't draft this", description: err instanceof Error ? err.message : undefined })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-4 rounded-xl border border-flame-200 bg-flame-50/60 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Wand2 className="h-4 w-4 text-flame-600" /> Draft one with AI
      </p>
      <p className="mt-0.5 text-xs text-ink-muted">
        Pick a project and add anything the résumé doesn&apos;t say: why you built it, hard decisions, results. AI writes the
        story from those facts only, and marks gaps in [brackets] for you to fill.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <select className="field" value={projectIndex} onChange={(e) => setProjectIndex(e.target.value)} aria-label="Project">
          {projects.map((p, i) => (
            <option key={i} value={String(i)}>
              {p.title}
            </option>
          ))}
          <option value="none">Something else (describe it in the notes)</option>
        </select>
        <textarea
          rows={2}
          className="field resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Built it because on-call kept missing lag spikes. Now used by 3 teams."
          aria-label="Notes for the AI"
        />
      </div>
      <div className="mt-3 flex justify-end">
        <button type="button" onClick={run} disabled={busy || (!project && notes.trim().length < 20)} className="btn-accent btn-sm">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {busy ? "Writing… (about 20s)" : "Draft case study"}
        </button>
      </div>
    </div>
  )
}

export default function ReviewEditor({ data, settings, onChange, onBack, onContinue, onTailor }: ReviewEditorProps) {
  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => onChange({ ...data, [key]: value })
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewPage, setPreviewPage] = useState<SitePage | undefined>(undefined)
  const [device, setDevice] = useState<Device>("desktop")
  const facts = { name: data.name, role: data.job_title, skills: data.skills.slice(0, 15) }

  // Keep contact rows locally so blank/duplicate labels don't collapse while the user is typing.
  const [contacts, setContactRows] = useState<Array<[string, string]>>(() => Object.entries(data.Contact_Info))
  const setContacts = (rows: Array<[string, string]>) => {
    setContactRows(rows)
    set(
      "Contact_Info",
      Object.fromEntries(rows.map(([k, v]) => [k.trim(), v.trim()] as [string, string]).filter(([k, v]) => k && v)),
    )
  }
  const missingPresets = CONTACT_PRESETS.filter(
    (p) => !contacts.some(([k]) => k.toLowerCase().includes(p.toLowerCase())),
  )

  const counts: Record<string, number | undefined> = {
    contact: contacts.length,
    skills: data.skills.length,
    experience: data.Experience.length,
    projects: data.projects.length,
    case_studies: data.case_studies.length,
    education: data.education.length,
    achievements: data.Achievements.length,
    leadership: data.Position_of_responsibility.length,
  }

  const nameMissing = !data.name.trim()

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      {/* Section nav */}
      <aside className="hidden lg:block">
        <div className="sticky top-28 space-y-6">
          <div className="card flex items-center gap-3 p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-sm font-bold text-white">
              {initials(data.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{data.name || "Your name"}</p>
              <p className="truncate text-xs text-ink-muted">{data.job_title || "Your role"}</p>
            </div>
          </div>
          <nav className="space-y-0.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#section-${s.id}`}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-paper-sunken hover:text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <s.icon className="h-4 w-4 text-ink-faint" />
                  {s.label}
                </span>
                {counts[s.id] !== undefined && <span className="text-xs text-ink-faint">{counts[s.id]}</span>}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 space-y-6 pb-28">
        <div className="flex items-start gap-3 rounded-2xl border border-flame-200 bg-flame-50 p-4 text-sm text-ink-soft">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-flame-600" />
          <p>
            <span className="font-semibold text-ink">Here&apos;s what our AI found.</span> Give it a quick once-over:
            fix anything that&apos;s off, reorder items, or add what&apos;s missing. Everything here goes straight into
            your site.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-raised p-4 shadow-card sm:flex-row sm:items-center">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-white">
            <Target className="h-5 w-5" />
          </span>
          <div className="flex-1 text-sm">
            <p className="font-semibold text-ink">Applying for a specific job?</p>
            <p className="text-ink-muted">
              Paste the job description to get a match score, see your gaps, and tailor your site and PDF résumé to it.
            </p>
          </div>
          <button type="button" onClick={onTailor} className="btn-primary btn-sm shrink-0">
            Tailor to a job
          </button>
        </div>

        {/* Basics */}
        <SectionCard id="basics" icon={User} title="Basics" description="The first thing visitors see.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              {(id) => (
                <input
                  id={id}
                  className={cn("field", nameMissing && "border-red-300")}
                  value={data.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Alex Morgan"
                  aria-invalid={nameMissing}
                />
              )}
            </Field>
            <Field label="Headline / role">
              {(id) => (
                <input
                  id={id}
                  className="field"
                  value={data.job_title ?? ""}
                  onChange={(e) => set("job_title", e.target.value)}
                  placeholder="Full-Stack Developer"
                />
              )}
            </Field>
            <Field
              label="Hero tagline"
              hint="One or two punchy sentences shown under your name."
              className="sm:col-span-2"
              action={
                <AIButton
                  kind="tagline"
                  text={data.hero_description ?? ""}
                  context={{ ...facts, about: data.about_description, experience: data.Experience.slice(0, 3) }}
                  onResult={(t) => set("hero_description", t)}
                />
              }
            >
              {(id) => (
                <textarea
                  id={id}
                  rows={2}
                  className="field resize-y"
                  value={data.hero_description ?? ""}
                  onChange={(e) => set("hero_description", e.target.value)}
                  placeholder="I build fast, accessible web apps that people enjoy using."
                />
              )}
            </Field>
            <Field
              label="About me"
              hint="A short bio for the About section."
              className="sm:col-span-2"
              action={
                <AIButton
                  kind="about"
                  text={data.about_description ?? ""}
                  context={{
                    ...facts,
                    experience: data.Experience.map((e) => ({ role: e.Position, company: e.Company, description: e.description })),
                    projects: data.projects.map((p) => p.title),
                    education: data.education.map((e) => `${e.Degree_name}, ${e.Institute_name}`),
                  }}
                  onResult={(t) => set("about_description", t)}
                />
              }
            >
              {(id) => (
                <textarea
                  id={id}
                  rows={4}
                  className="field resize-y"
                  value={data.about_description ?? ""}
                  onChange={(e) => set("about_description", e.target.value)}
                  placeholder="Tell visitors who you are, what you love working on, and what you're looking for next."
                />
              )}
            </Field>
          </div>
        </SectionCard>

        {/* Contact */}
        <SectionCard
          id="contact"
          icon={AtSign}
          title="Contact & links"
          description="Emails, phone numbers, profile links and location."
          count={contacts.length}
          onAdd={() => setContacts([...contacts, ["", ""]])}
          addLabel="Add link"
        >
          <div className="space-y-2.5">
            {contacts.map(([key, value], i) => (
              <div key={i} className="grid grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)_auto] gap-2">
                <input
                  className="field"
                  value={key}
                  onChange={(e) => setContacts(contacts.map((c, j) => (j === i ? [e.target.value, c[1]] : c)))}
                  placeholder="Label"
                  aria-label="Contact label"
                />
                <input
                  className="field"
                  value={value}
                  onChange={(e) => setContacts(contacts.map((c, j) => (j === i ? [c[0], e.target.value] : c)))}
                  placeholder="Value or URL"
                  aria-label="Contact value"
                />
                <button
                  type="button"
                  onClick={() => setContacts(contacts.filter((_, j) => j !== i))}
                  className="btn-ghost px-3 hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove contact"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {missingPresets.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs text-ink-faint">Quick add:</span>
                {missingPresets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setContacts([...contacts, [p, ""]])}
                    className="chip transition-colors hover:border-flame-300 hover:bg-flame-50 hover:text-ink"
                  >
                    <Plus className="h-3 w-3" /> {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        {/* Skills */}
        <SectionCard
          id="skills"
          icon={Wrench}
          title="Skills"
          description="Languages, frameworks, tools. Press Enter or comma to add."
          count={data.skills.length}
        >
          <TagInput value={data.skills} onChange={(v) => set("skills", v)} placeholder="e.g. TypeScript, React, Figma" />
        </SectionCard>

        {/* Experience */}
        <SectionCard
          id="experience"
          icon={Briefcase}
          title="Experience"
          description="Jobs, internships and freelance work, most recent first."
          count={data.Experience.length}
          onAdd={() =>
            set("Experience", [...data.Experience, { Company: "", Position: "", Skills: [], start_date: "", end_date: "" }])
          }
          addLabel="Add role"
        >
          <div className="space-y-3">
            {data.Experience.length === 0 && (
              <EmptyState
                label="Add a role"
                onAdd={() =>
                  set("Experience", [{ Company: "", Position: "", Skills: [], start_date: "", end_date: "" }])
                }
              />
            )}
            {data.Experience.map((exp, i) => {
              const patch = (p: Partial<ExperienceItem>) => set("Experience", patchAt(data.Experience, i, p))
              return (
                <ItemShell
                  key={i}
                  index={i}
                  total={data.Experience.length}
                  title={exp.Position || "Untitled role"}
                  subtitle={[exp.Company, [exp.start_date, exp.end_date].filter(Boolean).join(" – ")]
                    .filter(Boolean)
                    .join(" · ")}
                  onMove={(d) => set("Experience", move(data.Experience, i, d))}
                  onRemove={() => set("Experience", data.Experience.filter((_, j) => j !== i))}
                >
                  <Field label="Position">
                    {(id) => (
                      <input id={id} className="field" value={exp.Position} onChange={(e) => patch({ Position: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Company">
                    {(id) => (
                      <input id={id} className="field" value={exp.Company} onChange={(e) => patch({ Company: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Start">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={exp.start_date ?? ""}
                        onChange={(e) => patch({ start_date: e.target.value })}
                        placeholder="Jun 2024"
                      />
                    )}
                  </Field>
                  <Field label="End">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={exp.end_date ?? ""}
                        onChange={(e) => patch({ end_date: e.target.value })}
                        placeholder="Present"
                      />
                    )}
                  </Field>
                  <Field
                    label="What you did"
                    className="sm:col-span-2"
                    action={
                      <AIButton
                        kind="experience"
                        text={exp.description ?? ""}
                        context={{ ...facts, role: exp.Position, company: exp.Company, dates: [exp.start_date, exp.end_date], skills: exp.Skills }}
                        onResult={(t) => patch({ description: t })}
                      />
                    }
                  >
                    {(id) => (
                      <textarea
                        id={id}
                        rows={3}
                        className="field resize-y"
                        value={exp.description ?? ""}
                        onChange={(e) => patch({ description: e.target.value })}
                        placeholder="Lead with impact: what you built, for whom, and the result (numbers help)."
                      />
                    )}
                  </Field>
                  <Field label="Skills used" className="sm:col-span-2">
                    {(id) => <TagInput id={id} value={exp.Skills} onChange={(v) => patch({ Skills: v })} />}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>

        {/* Projects */}
        <SectionCard
          id="projects"
          icon={FolderGit2}
          title="Projects"
          description="Side projects, hackathons, open source. Your best work goes first."
          count={data.projects.length}
          onAdd={() => set("projects", [...data.projects, { title: "", desc: "", tech: [] }])}
          addLabel="Add project"
        >
          <div className="space-y-3">
            {data.projects.length === 0 && (
              <EmptyState label="Add a project" onAdd={() => set("projects", [{ title: "", desc: "", tech: [] }])} />
            )}
            {data.projects.map((p, i) => {
              const patch = (x: Partial<ProjectItem>) => set("projects", patchAt(data.projects, i, x))
              return (
                <ItemShell
                  key={i}
                  index={i}
                  total={data.projects.length}
                  title={p.title || "Untitled project"}
                  subtitle={p.tech.slice(0, 4).join(" · ")}
                  onMove={(d) => set("projects", move(data.projects, i, d))}
                  onRemove={() => set("projects", data.projects.filter((_, j) => j !== i))}
                >
                  <Field label="Project name" className="sm:col-span-2">
                    {(id) => <input id={id} className="field" value={p.title} onChange={(e) => patch({ title: e.target.value })} />}
                  </Field>
                  <Field
                    label="Description"
                    className="sm:col-span-2"
                    action={
                      <AIButton
                        kind="project"
                        text={p.desc}
                        context={{ ...facts, project: { title: p.title, tech: p.tech } }}
                        onResult={(t) => patch({ desc: t })}
                      />
                    }
                  >
                    {(id) => (
                      <textarea
                        id={id}
                        rows={3}
                        className="field resize-y"
                        value={p.desc}
                        onChange={(e) => patch({ desc: e.target.value })}
                        placeholder="What it does, your role, and the impact (users, speed, awards…)"
                      />
                    )}
                  </Field>
                  <Field label="Tech stack" className="sm:col-span-2">
                    {(id) => <TagInput id={id} value={p.tech} onChange={(v) => patch({ tech: v })} />}
                  </Field>
                  <Field label="Link" hint="GitHub repo, live demo or case study." className="sm:col-span-2">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={p.link ?? ""}
                        onChange={(e) => patch({ link: e.target.value })}
                        placeholder="github.com/you/project"
                      />
                    )}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>

        {/* Case studies */}
        <SectionCard
          id="case_studies"
          icon={BookOpen}
          title="Case studies"
          description="Long-form write-ups that get their own page on your site. Great for showing how you think."
          count={data.case_studies.length}
          onAdd={() => set("case_studies", [...data.case_studies, NEW_STUDY()])}
          addLabel="Write one"
        >
          <CaseStudyDrafter data={data} onDraft={(st) => set("case_studies", [...data.case_studies, st])} />
          <div className="space-y-3">
            {data.case_studies.map((c, i) => {
              const list = data.case_studies
              const patch = (x: Partial<CaseStudy>) => set("case_studies", patchAt(list, i, x))
              const left = countPlaceholders(c.body)
              const words = c.body.trim() ? c.body.trim().split(/\s+/).length : 0
              return (
                <ItemShell
                  key={c.id}
                  index={i}
                  total={list.length}
                  title={c.title || "Untitled case study"}
                  subtitle={[`${words} words`, left ? `${left} detail${left === 1 ? "" : "s"} to fill in` : ""].filter(Boolean).join(" · ")}
                  onMove={(d) => set("case_studies", move(list, i, d))}
                  onRemove={() => set("case_studies", list.filter((_, j) => j !== i))}
                >
                  <Field label="Title" className="sm:col-span-2">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={c.title}
                        onChange={(e) => patch({ title: e.target.value })}
                        placeholder="Cutting checkout latency by 70%"
                      />
                    )}
                  </Field>
                  <Field label="Summary" hint="One or two sentences for the card and page subtitle." className="sm:col-span-2">
                    {(id) => (
                      <textarea id={id} rows={2} className="field resize-y" value={c.summary} onChange={(e) => patch({ summary: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Your role">
                    {(id) => (
                      <input id={id} className="field" value={c.role ?? ""} onChange={(e) => patch({ role: e.target.value })} placeholder="Lead engineer" />
                    )}
                  </Field>
                  <Field label="When">
                    {(id) => (
                      <input id={id} className="field" value={c.date ?? ""} onChange={(e) => patch({ date: e.target.value })} placeholder="2024" />
                    )}
                  </Field>
                  <Field label="Tags" className="sm:col-span-2">
                    {(id) => <TagInput id={id} value={c.tags} onChange={(v) => patch({ tags: v })} />}
                  </Field>
                  <Field label="Link" hint="Optional: repo, live demo or write-up." className="sm:col-span-2">
                    {(id) => (
                      <input id={id} className="field" value={c.link ?? ""} onChange={(e) => patch({ link: e.target.value })} placeholder="github.com/you/project" />
                    )}
                  </Field>
                  <Field
                    label="Story"
                    hint="Formatting: ## Heading, - bullet, **bold**, [link text](https://…). Replace anything in [brackets] with the real detail."
                    className="sm:col-span-2"
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewPage({ kind: "case", slug: caseStudySlugs(list)[i]! })
                          setPreviewOpen(true)
                        }}
                        disabled={!c.title.trim()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-sunken disabled:opacity-40"
                      >
                        <PanelRightOpen className="h-3 w-3" /> Preview page
                      </button>
                    }
                  >
                    {(id) => (
                      <textarea
                        id={id}
                        rows={14}
                        className={cn("field resize-y font-mono text-[13px] leading-relaxed", left > 0 && "border-amber-300")}
                        value={c.body}
                        onChange={(e) => patch({ body: e.target.value })}
                        placeholder={"## The problem\nWhat was broken, and for whom?\n\n## What I did\n- Key decision\n- Another one\n\n## The result\n**The number that changed.**"}
                      />
                    )}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>

        {/* Education */}
        <SectionCard
          id="education"
          icon={GraduationCap}
          title="Education"
          description="Degrees, schools and certifications."
          count={data.education.length}
          onAdd={() =>
            set("education", [
              ...data.education,
              { Institute_name: "", Degree_name: "", Marks: "", start_date: "", end_date: "" },
            ])
          }
          addLabel="Add education"
        >
          <div className="space-y-3">
            {data.education.length === 0 && (
              <EmptyState
                label="Add education"
                onAdd={() =>
                  set("education", [{ Institute_name: "", Degree_name: "", Marks: "", start_date: "", end_date: "" }])
                }
              />
            )}
            {data.education.map((ed, i) => {
              const patch = (x: Partial<EducationItem>) => set("education", patchAt(data.education, i, x))
              return (
                <ItemShell
                  key={i}
                  index={i}
                  total={data.education.length}
                  title={ed.Degree_name || "Untitled degree"}
                  subtitle={ed.Institute_name}
                  onMove={(d) => set("education", move(data.education, i, d))}
                  onRemove={() => set("education", data.education.filter((_, j) => j !== i))}
                >
                  <Field label="Degree">
                    {(id) => (
                      <input id={id} className="field" value={ed.Degree_name} onChange={(e) => patch({ Degree_name: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Institute">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={ed.Institute_name}
                        onChange={(e) => patch({ Institute_name: e.target.value })}
                      />
                    )}
                  </Field>
                  <Field label="Start">
                    {(id) => (
                      <input id={id} className="field" value={ed.start_date ?? ""} onChange={(e) => patch({ start_date: e.target.value })} />
                    )}
                  </Field>
                  <Field label="End">
                    {(id) => (
                      <input id={id} className="field" value={ed.end_date ?? ""} onChange={(e) => patch({ end_date: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Grade / CGPA" className="sm:col-span-2">
                    {(id) => (
                      <input
                        id={id}
                        className="field"
                        value={ed.Marks}
                        onChange={(e) => patch({ Marks: e.target.value })}
                        placeholder="8.9 CGPA"
                      />
                    )}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>

        {/* Achievements */}
        <SectionCard
          id="achievements"
          icon={Award}
          title="Achievements"
          description="Awards, hackathons, scholarships, certifications, publications."
          count={data.Achievements.length}
          onAdd={() => set("Achievements", [...data.Achievements, { achievement_name: "", institute_name: "", description: "" }])}
          addLabel="Add achievement"
        >
          <div className="space-y-3">
            {data.Achievements.length === 0 && (
              <EmptyState
                label="Add an achievement"
                onAdd={() => set("Achievements", [{ achievement_name: "", institute_name: "", description: "" }])}
              />
            )}
            {data.Achievements.map((a, i) => {
              const patch = (x: Partial<AchievementItem>) => set("Achievements", patchAt(data.Achievements, i, x))
              return (
                <ItemShell
                  key={i}
                  index={i}
                  total={data.Achievements.length}
                  title={a.achievement_name || "Untitled achievement"}
                  subtitle={a.institute_name}
                  onMove={(d) => set("Achievements", move(data.Achievements, i, d))}
                  onRemove={() => set("Achievements", data.Achievements.filter((_, j) => j !== i))}
                >
                  <Field label="Title">
                    {(id) => (
                      <input id={id} className="field" value={a.achievement_name} onChange={(e) => patch({ achievement_name: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Issued by">
                    {(id) => (
                      <input id={id} className="field" value={a.institute_name} onChange={(e) => patch({ institute_name: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Details" className="sm:col-span-2">
                    {(id) => (
                      <textarea id={id} rows={2} className="field resize-y" value={a.description} onChange={(e) => patch({ description: e.target.value })} />
                    )}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>

        {/* Leadership */}
        <SectionCard
          id="leadership"
          icon={Users}
          title="Leadership"
          description="Clubs, societies, volunteering and positions of responsibility."
          count={data.Position_of_responsibility.length}
          onAdd={() =>
            set("Position_of_responsibility", [...data.Position_of_responsibility, { position_name: "", soc_name: "", description: "" }])
          }
          addLabel="Add role"
        >
          <div className="space-y-3">
            {data.Position_of_responsibility.length === 0 && (
              <EmptyState
                label="Add a leadership role"
                onAdd={() => set("Position_of_responsibility", [{ position_name: "", soc_name: "", description: "" }])}
              />
            )}
            {data.Position_of_responsibility.map((r, i) => {
              const list = data.Position_of_responsibility
              const patch = (x: Partial<ResponsibilityItem>) => set("Position_of_responsibility", patchAt(list, i, x))
              return (
                <ItemShell
                  key={i}
                  index={i}
                  total={list.length}
                  title={r.position_name || "Untitled role"}
                  subtitle={r.soc_name}
                  onMove={(d) => set("Position_of_responsibility", move(list, i, d))}
                  onRemove={() => set("Position_of_responsibility", list.filter((_, j) => j !== i))}
                >
                  <Field label="Role">
                    {(id) => (
                      <input id={id} className="field" value={r.position_name} onChange={(e) => patch({ position_name: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Organisation">
                    {(id) => <input id={id} className="field" value={r.soc_name} onChange={(e) => patch({ soc_name: e.target.value })} />}
                  </Field>
                  <Field label="What you did" className="sm:col-span-2">
                    {(id) => (
                      <textarea id={id} rows={2} className="field resize-y" value={r.description} onChange={(e) => patch({ description: e.target.value })} />
                    )}
                  </Field>
                </ItemShell>
              )
            })}
          </div>
        </SectionCard>
      </div>

      {/* Live preview drawer */}
      {previewOpen && (
        <div className="fixed bottom-[65px] right-0 top-16 z-[45] flex w-full animate-fade-in flex-col border-l border-line bg-paper shadow-lift sm:w-[min(760px,55vw)]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Live preview</p>
              <p className="text-xs text-ink-muted">Updates as you type</p>
            </div>
            <div className="flex items-center gap-2">
              <DeviceToggle device={device} onChange={setDevice} />
              <button type="button" onClick={() => setPreviewOpen(false)} className="btn-ghost p-2" aria-label="Close preview">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <LivePreview
            data={data}
            settings={settings}
            device={device}
            page={previewPage}
            height="calc(100vh - 200px)"
            className="flex-1 overflow-auto"
          />
        </div>
      )}

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/85 backdrop-blur-xl">
        <div className="container flex items-center justify-between gap-3 py-3">
          <button type="button" onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Upload a different resume</span>
            <span className="sm:hidden">Back</span>
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            {nameMissing && <span className="hidden text-sm text-red-600 md:inline">Add your name to continue</span>}
            <button
              type="button"
              onClick={() => {
                setPreviewPage({ kind: "home" })
                setPreviewOpen((o) => !o)
              }}
              className="btn-secondary"
              aria-pressed={previewOpen}
            >
              {previewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span className="hidden sm:inline">{previewOpen ? "Hide preview" : "Live preview"}</span>
            </button>
            <button type="button" onClick={onContinue} disabled={nameMissing} className="btn-primary">
              Design it <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
