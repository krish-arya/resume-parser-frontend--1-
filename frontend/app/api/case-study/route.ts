import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { describeAIError, FALLBACK, getClient, hasAICredentials, MODEL } from "@/lib/ai"

export const runtime = "nodejs"
export const maxDuration = 60

const CaseStudySchema = z.object({
  title: z.string(),
  summary: z.string(),
  role: z.string(),
  tags: z.array(z.string()),
  body: z.string(),
})

const SYSTEM = `You write portfolio case studies: honest, specific, first-person write-ups of one piece of work.

Write the case study in light markdown, using only these features:
- "## " section headings. Use these four: The problem, What I did, The result, What I learned. Add one more only if the facts clearly need it.
- Short paragraphs. Use "- " bullets for lists of steps or features.
- **bold** for a key number or phrase, used at most a few times.

Rules:
- Use only facts given in <project>, <notes> and <person>. Never invent metrics, users, employers, dates, teammates or technologies.
- Where a strong case study would need a detail that isn't given (a number, a constraint, a decision), put a short placeholder in square brackets for the author to fill in. For example: "[add how many users signed up]". Use 2–4 placeholders at most.
- Write 250–450 words, in plain English, without hype or buzzwords.
- title: specific and outcome-led, under 70 characters. Don't put the word "Case study" in it.
- summary: one or two sentences for the card and the page subtitle.
- role: the author's role on this work, if the facts say it. Otherwise "".
- tags: 2–6 technologies or skills taken from the facts.`

interface Body {
  project?: { title?: string; desc?: string; tech?: string[]; link?: string }
  notes?: string
  person?: { name?: string; role?: string }
}

export async function POST(request: NextRequest) {
  if (!hasAICredentials()) {
    return NextResponse.json({ error: "AI writing isn't configured on this server." }, { status: 503 })
  }
  let body: Body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 6000) : ""
  const project = body.project ?? {}
  if (!project.title?.trim() && !notes.trim()) {
    return NextResponse.json({ error: "Pick a project or add some notes first." }, { status: 400 })
  }

  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 8000,
      ...FALLBACK,
      output_config: { effort: "low", format: betaZodOutputFormat(CaseStudySchema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `<person>\n${JSON.stringify(body.person ?? {})}\n</person>\n\n<project>\n${JSON.stringify(project, null, 2).slice(0, 4000)}\n</project>\n\n<notes>\n${notes || "(none)"}\n</notes>\n\nWrite the case study.`,
        },
      ],
    })

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "The AI declined this request." }, { status: 422 })
    }
    if (!response.parsed_output) {
      return NextResponse.json({ error: "The AI returned an incomplete draft. Try again." }, { status: 502 })
    }
    return NextResponse.json({ study: response.parsed_output })
  } catch (error) {
    console.error("[case-study]", error)
    const { status, message } = describeAIError(error)
    return NextResponse.json({ error: message }, { status })
  }
}
