import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { describeAIError, FALLBACK, getClient, hasAICredentials, MODEL } from "@/lib/ai"
import type { ResumeData } from "@/lib/types"

export const runtime = "nodejs"
export const maxDuration = 60

// Vercel rejects request bodies over 4.5 MB, so cap uploads just below that.
const MAX_BYTES = 4 * 1024 * 1024

const ResumeSchema = z.object({
  name: z.string(),
  job_title: z.string(),
  hero_description: z.string(),
  about_description: z.string(),
  skills: z.array(z.string()),
  experience: z.array(
    z.object({
      position: z.string(),
      company: z.string(),
      start_date: z.string(),
      end_date: z.string(),
      description: z.string(),
      skills: z.array(z.string()),
    }),
  ),
  projects: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      tech: z.array(z.string()),
      link: z.string(),
    }),
  ),
  education: z.array(
    z.object({
      degree: z.string(),
      institute: z.string(),
      grade: z.string(),
      start_date: z.string(),
      end_date: z.string(),
    }),
  ),
  achievements: z.array(z.object({ title: z.string(), issuer: z.string(), description: z.string() })),
  leadership: z.array(z.object({ role: z.string(), organization: z.string(), description: z.string() })),
  contacts: z.array(z.object({ label: z.string(), value: z.string() })),
})

const SYSTEM = `You turn résumés into structured content for a personal portfolio website.

Read the entire document, every page and every column, and extract the person's details into the schema.

Rules:
- Facts (names, employers, titles, dates, grades, links, numbers) must come from the résumé. Never invent them. Use "" or [] when something is absent.
- Keep dates as written, shortened to "Mon YYYY" or "YYYY" where possible. Use "Present" for current roles.
- experience[].description: rewrite the role's bullet points as 1–3 crisp sentences in first person, keeping concrete metrics.
- projects[].description: 1–2 sentences on what it does and its impact. Put any URL for the project in link.
- job_title: the person's current or target role, short (e.g. "Full-Stack Developer").
- hero_description: one punchy first-person sentence for the top of the site, under 25 words.
- about_description: a warm, specific first-person bio of 3–4 sentences, based only on the résumé.
- skills: individual technologies, tools and languages, de-duplicated, most important first. Max 24.
- contacts: use canonical labels: Email, Phone, LinkedIn, GitHub, Website, Portfolio, Twitter, Location. Values exactly as written.
- leadership: positions of responsibility, clubs, societies, volunteering roles.
- achievements: awards, scholarships, competition results, certifications, publications.`

function toResumeData(p: z.infer<typeof ResumeSchema>): ResumeData {
  const contacts: Record<string, string> = {}
  for (const c of p.contacts) {
    const label = c.label.trim()
    const value = c.value.trim()
    if (!label || !value) continue
    // Avoid collapsing duplicate labels (e.g. two emails).
    let key = label
    for (let i = 2; contacts[key]; i++) key = `${label} ${i}`
    contacts[key] = value
  }
  return {
    name: p.name,
    job_title: p.job_title,
    hero_description: p.hero_description,
    about_description: p.about_description,
    skills: p.skills,
    Experience: p.experience.map((e) => ({
      Position: e.position,
      Company: e.company,
      start_date: e.start_date,
      end_date: e.end_date,
      description: e.description,
      Skills: e.skills,
    })),
    projects: p.projects.map((x) => ({ title: x.title, desc: x.description, tech: x.tech, link: x.link })),
    education: p.education.map((e) => ({
      Degree_name: e.degree,
      Institute_name: e.institute,
      Marks: e.grade,
      start_date: e.start_date,
      end_date: e.end_date,
    })),
    Achievements: p.achievements.map((a) => ({
      achievement_name: a.title,
      institute_name: a.issuer,
      description: a.description,
    })),
    Position_of_responsibility: p.leadership.map((l) => ({
      position_name: l.role,
      soc_name: l.organization,
      description: l.description,
    })),
    Contact_Info: contacts,
    case_studies: [],
  }
}

export async function POST(request: NextRequest) {
  if (!hasAICredentials()) {
    return NextResponse.json(
      { error: "AI parsing isn't configured. Set ANTHROPIC_API_KEY (or ANTHROPIC_AUTH_TOKEN) on the server." },
      { status: 503 },
    )
  }

  let file: File | null = null
  try {
    file = (await request.formData()).get("file") as File | null
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 })
  }
  if (!file || typeof file === "string") return NextResponse.json({ error: "No file provided." }, { status: 400 })
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  if (!isPdf) return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File is larger than 4 MB." }, { status: 413 })

  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return NextResponse.json({ error: "That file isn't a valid PDF." }, { status: 400 })
  }

  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      ...FALLBACK,
      output_config: { effort: "medium", format: betaZodOutputFormat(ResumeSchema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") },
            },
            { type: "text", text: "Extract this résumé into the schema." },
          ],
        },
      ],
    })

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "The AI declined to process this document." }, { status: 422 })
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      return NextResponse.json({ error: "We couldn't read enough from this résumé. Please try again." }, { status: 422 })
    }

    const data = toResumeData(response.parsed_output)
    if (!data.name && !data.Experience.length && !data.education.length) {
      return NextResponse.json(
        { error: "This doesn't look like a résumé, or the text couldn't be read." },
        { status: 422 },
      )
    }
    return NextResponse.json({ success: true, data, model: response.model })
  } catch (error) {
    console.error("[parse]", error)
    const { status, message } = describeAIError(error)
    return NextResponse.json({ error: message }, { status })
  }
}
