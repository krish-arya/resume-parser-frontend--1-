import { NextResponse, type NextRequest } from "next/server"
import { describeAIError, FALLBACK, getClient, hasAICredentials, MODEL } from "@/lib/ai"

export const runtime = "nodejs"
export const maxDuration = 60

const KINDS = {
  tagline: "a hero tagline for the top of their portfolio: one punchy first-person sentence, under 25 words",
  about: "an 'About me' bio: 3–4 warm, specific first-person sentences",
  experience: "a description of this role: 1–3 crisp first-person sentences that lead with impact and keep any metrics",
  project: "a project description: 1–2 sentences on what it does, the interesting technical bit, and the impact",
} as const

type Kind = keyof typeof KINDS

interface Body {
  kind: Kind
  text: string
  /** Facts the model may use: name, role, skills, and the item being described. */
  context: Record<string, unknown>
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
  if (!body || !(body.kind in KINDS) || typeof body.text !== "string" || body.text.length > 4000) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const task = body.text.trim()
    ? `Rewrite the draft below as ${KINDS[body.kind]}. Keep every fact; make it clearer, more specific and more compelling.`
    : `Write ${KINDS[body.kind]}, using only the facts provided.`

  try {
    const response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      ...FALLBACK,
      output_config: { effort: "low" },
      system:
        "You write copy for personal portfolio websites. Never invent employers, numbers, awards or technologies that aren't in the facts. Reply with the finished text only: no quotes, no preamble, no markdown.",
      messages: [
        {
          role: "user",
          content: `${task}\n\n<facts>\n${JSON.stringify(body.context ?? {}, null, 2).slice(0, 6000)}\n</facts>\n\n<draft>\n${body.text}\n</draft>`,
        },
      ],
    })

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "The AI declined this request." }, { status: 422 })
    }
    const text = response.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("")
      .trim()
      .replace(/^["“]|["”]$/g, "")
    if (!text) return NextResponse.json({ error: "The AI returned nothing. Try again." }, { status: 502 })
    return NextResponse.json({ text })
  } catch (error) {
    console.error("[improve]", error)
    const { status, message } = describeAIError(error)
    return NextResponse.json({ error: message }, { status })
  }
}
