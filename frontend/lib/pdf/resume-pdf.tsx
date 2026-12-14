// Loaded on demand (dynamic import) so react-pdf never lands in the main bundle.
import type { ReactNode } from "react"
import { Document, Font, Link, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer"
import type { ResumeData, SiteSettings } from "@/lib/types"
import { getTheme, readableOn } from "@/lib/site/themes"
import { contactHref } from "@/lib/site/portfolio"

let fontsReady = false
function registerFonts() {
  if (fontsReady) return
  const base = typeof window !== "undefined" ? window.location.origin : ""
  Font.register({
    family: "Inter",
    fonts: [
      { src: `${base}/fonts/Inter-Regular.ttf` },
      { src: `${base}/fonts/Inter-Italic.ttf`, fontStyle: "italic" },
      { src: `${base}/fonts/Inter-SemiBold.ttf`, fontWeight: 600 },
      { src: `${base}/fonts/Inter-Bold.ttf`, fontWeight: 700 },
    ],
  })
  // Résumés read better without words broken across lines.
  Font.registerHyphenationCallback((word) => [word])
  fontsReady = true
}

const INK = "#111827"
const SOFT = "#374151"
const MUTED = "#6b7280"
const RULE = "#e5e7eb"

/** The theme accent, unless it's too light to read on white paper. */
function pdfAccent(settings: SiteSettings) {
  const accent = settings.accent ?? getTheme(settings.theme).accents[0]!
  return readableOn(accent) === "#ffffff" ? accent : "#1f2937"
}

const has = (s?: string | null) => !!s && s.trim().length > 0

function dates(a?: string, b?: string) {
  return [a, b].filter(has).join(" – ")
}

/** Multi-line descriptions become bullets; a single paragraph stays a paragraph. */
function lines(text?: string) {
  return (text ?? "")
    .split(/\n+/)
    .map((l) => l.replace(/^\s*[-*•]\s*/, "").trim())
    .filter(Boolean)
}

function prettyLink(v: string) {
  return v.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "")
}

function makeStyles(accent: string) {
  return StyleSheet.create({
    page: { fontFamily: "Inter", fontSize: 9.5, color: SOFT, paddingTop: 40, paddingBottom: 40, paddingHorizontal: 44, lineHeight: 1.45 },
    // react-pdf inherits lineHeight as absolute points, so large text needs its own.
    name: { fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.4, lineHeight: 1.2 },
    headline: { fontSize: 11, color: accent, fontWeight: 600, marginTop: 2, lineHeight: 1.35 },
    contacts: { flexDirection: "row", flexWrap: "wrap", marginTop: 8, color: MUTED, fontSize: 8.8 },
    contact: { color: MUTED, textDecoration: "none" },
    dot: { marginHorizontal: 5, color: "#d1d5db" },
    section: { marginTop: 14 },
    sectionTitle: {
      fontSize: 8.5,
      fontWeight: 700,
      color: accent,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      paddingBottom: 3,
      borderBottomWidth: 0.8,
      borderBottomColor: RULE,
      marginBottom: 6,
    },
    item: { marginBottom: 7 },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    title: { fontSize: 10, fontWeight: 700, color: INK, flexShrink: 1, paddingRight: 8 },
    sub: { fontWeight: 400, color: SOFT },
    when: { fontSize: 8.6, color: MUTED, flexShrink: 0 },
    para: { marginTop: 2 },
    bullet: { flexDirection: "row", marginTop: 1.5 },
    bulletDot: { width: 9, color: accent },
    bulletText: { flex: 1 },
    meta: { fontSize: 8.4, color: MUTED, marginTop: 2 },
    link: { color: accent, textDecoration: "none", fontSize: 8.6 },
  })
}

type Styles = ReturnType<typeof makeStyles>

function Body({ text, s }: { text?: string; s: Styles }) {
  const l = lines(text)
  if (l.length === 0) return null
  if (l.length === 1) return <Text style={s.para}>{l[0]}</Text>
  return (
    <View style={s.para}>
      {l.map((t, i) => (
        <View key={i} style={s.bullet}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  )
}

function Section({ title, s, children }: { title: string; s: Styles; children: ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle} minPresenceAhead={30}>
        {title}
      </Text>
      {children}
    </View>
  )
}

export function ResumeDocument({ data, settings }: { data: ResumeData; settings: SiteSettings }) {
  const s = makeStyles(pdfAccent(settings))
  const on = settings.sections
  const name = data.name.trim() || "Your Name"
  const contacts = Object.entries(data.Contact_Info).filter(([k, v]) => has(k) && has(v))
  const experience = data.Experience.filter((e) => has(e.Position) || has(e.Company))
  const projects = data.projects.filter((p) => has(p.title) || has(p.desc))
  const education = data.education.filter((e) => has(e.Degree_name) || has(e.Institute_name))
  const achievements = data.Achievements.filter((a) => has(a.achievement_name))
  const leadership = data.Position_of_responsibility.filter((p) => has(p.position_name) || has(p.soc_name))
  const summary = data.about_description?.trim() || data.hero_description?.trim()

  return (
    <Document title={`${name} — Résumé`} author={name} subject={data.job_title || "Résumé"} creator="LaunchMyFolio" producer="LaunchMyFolio">
      <Page size="A4" style={s.page}>
        <View>
          <Text style={s.name}>{name}</Text>
          {has(data.job_title) && <Text style={s.headline}>{data.job_title}</Text>}
          {contacts.length > 0 && (
            <View style={s.contacts}>
              {contacts.map(([label, value], i) => {
                const href = contactHref(label, value)
                const text = /location|address|city/i.test(label) ? value : prettyLink(value)
                return (
                  <View key={label} style={{ flexDirection: "row" }}>
                    {i > 0 && <Text style={s.dot}>·</Text>}
                    {href ? (
                      <Link src={href} style={s.contact}>
                        {text}
                      </Link>
                    ) : (
                      <Text>{text}</Text>
                    )}
                  </View>
                )
              })}
            </View>
          )}
        </View>

        {on.about && has(summary) && (
          <Section title="Summary" s={s}>
            <Text>{summary}</Text>
          </Section>
        )}

        {on.experience && experience.length > 0 && (
          <Section title="Experience" s={s}>
            {experience.map((e, i) => (
              <View key={i} style={s.item} wrap={false}>
                <View style={s.row}>
                  <Text style={s.title}>
                    {e.Position}
                    {has(e.Company) && <Text style={s.sub}>{has(e.Position) ? `  ·  ${e.Company}` : e.Company}</Text>}
                  </Text>
                  <Text style={s.when}>{dates(e.start_date, e.end_date)}</Text>
                </View>
                <Body text={e.description} s={s} />
                {e.Skills.length > 0 && <Text style={s.meta}>{e.Skills.join(" · ")}</Text>}
              </View>
            ))}
          </Section>
        )}

        {on.projects && projects.length > 0 && (
          <Section title="Projects" s={s}>
            {projects.map((p, i) => {
              const href = p.link ? contactHref("link", p.link) : null
              return (
                <View key={i} style={s.item} wrap={false}>
                  <View style={s.row}>
                    <Text style={s.title}>
                      {p.title}
                      {p.tech.length > 0 && <Text style={s.sub}>{`  ·  ${p.tech.join(", ")}`}</Text>}
                    </Text>
                    {href && (
                      <Link src={href} style={s.link}>
                        {prettyLink(p.link!)}
                      </Link>
                    )}
                  </View>
                  <Body text={p.desc} s={s} />
                </View>
              )
            })}
          </Section>
        )}

        {on.skills && data.skills.length > 0 && (
          <Section title="Skills" s={s}>
            <Text>{data.skills.join(", ")}</Text>
          </Section>
        )}

        {on.education && education.length > 0 && (
          <Section title="Education" s={s}>
            {education.map((e, i) => (
              <View key={i} style={s.item} wrap={false}>
                <View style={s.row}>
                  <Text style={s.title}>
                    {e.Degree_name}
                    {has(e.Institute_name) && <Text style={s.sub}>{has(e.Degree_name) ? `  ·  ${e.Institute_name}` : e.Institute_name}</Text>}
                  </Text>
                  <Text style={s.when}>{dates(e.start_date, e.end_date)}</Text>
                </View>
                {has(e.Marks) && <Text style={s.meta}>{e.Marks}</Text>}
              </View>
            ))}
          </Section>
        )}

        {on.achievements && achievements.length > 0 && (
          <Section title="Achievements" s={s}>
            {achievements.map((a, i) => (
              <View key={i} style={s.bullet} wrap={false}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>
                  <Text style={{ fontWeight: 600, color: INK }}>{a.achievement_name}</Text>
                  {has(a.institute_name) && `, ${a.institute_name}`}
                  {has(a.description) && `. ${a.description}`}
                </Text>
              </View>
            ))}
          </Section>
        )}

        {on.leadership && leadership.length > 0 && (
          <Section title="Leadership" s={s}>
            {leadership.map((p, i) => (
              <View key={i} style={s.bullet} wrap={false}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>
                  <Text style={{ fontWeight: 600, color: INK }}>{p.position_name}</Text>
                  {has(p.soc_name) && `, ${p.soc_name}`}
                  {has(p.description) && `. ${p.description}`}
                </Text>
              </View>
            ))}
          </Section>
        )}
      </Page>
    </Document>
  )
}

/** Render the résumé to a PDF blob in the browser. */
export async function buildResumePdf(data: ResumeData, settings: SiteSettings): Promise<Blob> {
  registerFonts()
  return pdf(<ResumeDocument data={data} settings={settings} />).toBlob()
}
