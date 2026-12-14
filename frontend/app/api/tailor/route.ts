import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { describeAIError, FALLBACK, getClient, hasAICredentials, MODEL } from "@/lib/ai"
import type { ResumeData } from "@/lib/types"

export const runtime = "nodejs"
export const maxDuration = 60

const TailorSchema = z.object({
  target_role: z.string(),
  target_company: z.string(),
  match_score: z.number(),
  verdict: z.string(),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  keywords_matched: z.array(z.string()),
  keywords_missing: z.array(z.string()),
  job_title: z.string(),
  hero_description: z.string(),
  about_description: z.string(),
  skills: z.array(z.string()),
  experience: z.array(z.object({ index: z.number(), description: z.string() })),
  projects: z.array(z.object({ index: z.number(), description: z.string() })),
})

export type TailorResult = z.infer<typeof TailorSchema>

const SYSTEM = `You help a job seeker tailor their portfolio and résumé to one job description, honestly.

You get their current content as JSON (<resume>) and a job description (<job>). Rewrite their content so that the experience most relevant to this job comes first and is described in the job's own vocabulary where that vocabulary truthfully fits.

Hard rules:
- Never add an employer, title, metric, date, credential, responsibility or technology that is not already in <resume>. Rephrasing and re-emphasising is fine; inventing is not.
- If the job asks for something the person doesn't show, it belongs in gaps. Don't paper over it in the copy.
- job_title: their headline. Move it toward the target role only as far as the résumé supports. Don't add seniority they don't have.
- hero_description: one first-person sentence under 25 words, aimed at this kind of role.
- about_description: 3–4 first-person sentences.
- skills: the same skills as <resume>.skills, reordered with the most relevant to the job first. Don't add or drop any.
- experience / projects: one entry per item that should change, by its index in <resume>. Rewrite its description in 1–3 sentences (experience) or 1–2 sentences (projects), keeping every metric. Leave out items that don't need a change.
- match_score: 0–100, your honest estimate of how well the résumé fits the job's stated requirements.
- verdict: one plain sentence summarising the fit.
- strengths: 2–5 requirements they clearly meet, each with the evidence ("Kafka at scale: owns Swiggy's 1.2M orders/day pipeline").
- gaps: 0–5 requirements the résumé doesn't show, each with a constructive suggestion.
- keywords_matched / keywords_missing: important skills and terms from the job, split by whether the résumé shows them. At most 12 each.
- target_role / target_company: from the job description; "" if not stated.`

function clean(resume: ResumeData) {
  return {
    name: resume.name,
    job_title: resume.job_title,
    hero_description: resume.hero_description,
    about_description: resume.about_description,
    skills: resume.skills,
    experience: resume.Experience.map((e, index) => ({
      index,
      position: e.Position,
      company: e.Company,
      dates: [e.start_date, e.end_date].filter(Boolean).join(" – "),
      description: e.description ?? "",
      skills: e.Skills,
    })),
    projects: resume.projects.map((p, index) => ({ index, title: p.title, description: p.desc, tech: p.tech })),
    education: resume.education.map((e) => `${e.Degree_name}, ${e.Institute_name} ${e.Marks ?? ""}`.trim()),
    achievements: resume.Achievements.map((a) => `${a.achievement_name} (${a.institute_name}): ${a.description}`),
    leadership: resume.Position_of_responsibility.map((p) => `${p.position_name}, ${p.soc_name}: ${p.description}`),
  }
}

export async function POST(request: NextRequest) {
  if (!hasAICredentials()) {
    return NextResponse.json({ error: "AI tailoring isn't configured on this server." }, { status: 503 })
  }
  let body: { resume?: ResumeData; job?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }
  const job = typeof body.job === "string" ? body.job.trim() : ""
  const resume = body.resume
  if (!resume || !Array.isArray(resume.skills) || !Array.isArray(resume.Experience) || !Array.isArray(resume.projects)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }
  if (job.length < 80) {
    return NextResponse.json({ error: "Paste the full job description (at least a few sentences)." }, { status: 400 })
  }

  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 12000,
      ...FALLBACK,
      output_config: { effort: "low", format: betaZodOutputFormat(TailorSchema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `<resume>\n${JSON.stringify(clean(resume), null, 2).slice(0, 30000)}\n</resume>\n\n<job>\n${job.slice(0, 15000)}\n</job>`,
        },
      ],
    })

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "The AI declined this request." }, { status: 422 })
    }
    const out = response.parsed_output
    if (!out) return NextResponse.json({ error: "The AI returned an incomplete answer. Try again." }, { status: 502 })

    // Enforce the rules the model was given: same skills, valid indices, non-empty rewrites.
    const original = new Map(resume.skills.map((s) => [s.toLowerCase(), s]))
    const ordered: string[] = []
    for (const s of out.skills) {
      const hit = original.get(s.trim().toLowerCase())
      if (hit && !ordered.includes(hit)) ordered.push(hit)
    }
    for (const s of resume.skills) if (!ordered.includes(s)) ordered.push(s)

    const result: TailorResult = {
      ...out,
      match_score: Math.max(0, Math.min(100, Math.round(out.match_score))),
      skills: ordered,
      experience: out.experience.filter(
        (e) => Number.isInteger(e.index) && e.index >= 0 && e.index < resume.Experience.length && e.description.trim(),
      ),
      projects: out.projects.filter(
        (p) => Number.isInteger(p.index) && p.index >= 0 && p.index < resume.projects.length && p.description.trim(),
      ),
    }
    return NextResponse.json({ result })
  } catch (error) {
    console.error("[tailor]", error)
    const { status, message } = describeAIError(error)
    return NextResponse.json({ error: message }, { status })
  }
}
