import "server-only"
import Anthropic from "@anthropic-ai/sdk"

export const MODEL = "claude-sonnet-5-5"

/** If Sonnet 5.5 declines a request, the API re-runs it on a fallback model chosen by refusal category. */
export const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
}

let client: Anthropic | null = null

export function hasAICredentials() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)
}

/** Reads ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN from the environment. */
export function getClient() {
  client ??= new Anthropic()
  return client
}

/** Map SDK errors to a status + message the UI can show. */
export function describeAIError(error: unknown): { status: number; message: string } {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return { status: 503, message: "The AI service isn't configured correctly (invalid or expired credentials)." }
  }
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 429, message: "We're getting a lot of requests right now. Please try again in a minute." }
  }
  if (error instanceof Anthropic.BadRequestError) {
    return { status: 422, message: "The AI couldn't process this file. Is it a valid, non-encrypted PDF?" }
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return { status: 502, message: "Couldn't reach the AI service. Check your connection and try again." }
  }
  if (error instanceof Anthropic.APIError) {
    return { status: 502, message: `AI service error (${error.status ?? "unknown"}). Please try again.` }
  }
  return { status: 500, message: error instanceof Error ? error.message : "Something went wrong." }
}
