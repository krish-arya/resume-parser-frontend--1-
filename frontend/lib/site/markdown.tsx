import type { ReactNode } from "react"
import { safeUrl } from "@/lib/site/portfolio"

/*
 * A deliberately small markdown subset for case studies, rendered with React so
 * every piece of user text is escaped. Supported:
 *   ## Heading / ### Subheading
 *   - bullet / * bullet,  1. numbered
 *   > quote
 *   **bold**, *italic*, `code`, [text](https://link)
 * Anything else is a paragraph; single newlines inside a paragraph become line breaks.
 */

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }

export function parseBlocks(src: string): Block[] {
  const blocks: Block[] = []
  const lines = src.replace(/\r\n?/g, "\n").split("\n")
  let para: string[] = []
  let quote: string[] = []
  let list: { type: "ul" | "ol"; items: string[] } | null = null

  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join("\n") })
    if (quote.length) blocks.push({ type: "quote", text: quote.join("\n") })
    if (list) blocks.push(list)
    para = []
    quote = []
    list = null
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    const t = line.trim()
    if (!t) {
      flush()
      continue
    }
    let m: RegExpExecArray | null
    if ((m = /^(#{2,3})\s+(.+)$/.exec(t)) || (m = /^#\s+(.+)$/.exec(t))) {
      flush()
      const level = m.length === 3 && m[1] === "###" ? "h3" : "h2"
      blocks.push({ type: level, text: (m[2] ?? m[1])! })
      continue
    }
    if ((m = /^[-*•]\s+(.+)$/.exec(t))) {
      if (!list || list.type !== "ul") {
        flush()
        list = { type: "ul", items: [] }
      }
      list.items.push(m[1]!)
      continue
    }
    if ((m = /^\d+[.)]\s+(.+)$/.exec(t))) {
      if (!list || list.type !== "ol") {
        flush()
        list = { type: "ol", items: [] }
      }
      list.items.push(m[1]!)
      continue
    }
    if ((m = /^>\s?(.*)$/.exec(t))) {
      if (para.length || list) flush()
      quote.push(m[1]!)
      continue
    }
    if (list || quote.length) flush()
    para.push(t)
  }
  flush()
  return blocks
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g

export function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE)
  const out: ReactNode[] = []
  parts.forEach((part, i) => {
    if (!part) return
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) out.push(<strong key={i}>{part.slice(2, -2)}</strong>)
    else if (part.startsWith("`") && part.endsWith("`") && part.length > 2) out.push(<code key={i}>{part.slice(1, -1)}</code>)
    else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) out.push(<em key={i}>{part.slice(1, -1)}</em>)
    else if (part.startsWith("[")) {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)
      const href = m ? safeUrl(m[2]) : null
      out.push(
        href ? (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer">
            {m![1]}
          </a>
        ) : (
          part
        ),
      )
    } else {
      // Keep single newlines as line breaks.
      part.split("\n").forEach((seg, j, arr) => {
        out.push(seg)
        if (j < arr.length - 1) out.push(<br key={`${i}-${j}`} />)
      })
    }
  })
  return <>{out}</>
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseBlocks(source).map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i}>
                <Inline text={b.text} />
              </h2>
            )
          case "h3":
            return (
              <h3 key={i}>
                <Inline text={b.text} />
              </h3>
            )
          case "quote":
            return (
              <blockquote key={i}>
                <Inline text={b.text} />
              </blockquote>
            )
          case "ul":
          case "ol": {
            const List = b.type
            return (
              <List key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline text={it} />
                  </li>
                ))}
              </List>
            )
          }
          default:
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            )
        }
      })}
    </>
  )
}

/** Plain-text version (for meta descriptions and the PDF). */
export function stripInline(text: string) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
}
