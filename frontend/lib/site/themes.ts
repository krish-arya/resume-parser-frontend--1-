import type { ThemeId } from "@/lib/types"

export interface ThemeDef {
  id: ThemeId
  name: string
  tagline: string
  bestFor: string
  dark: boolean
  /** Google Fonts css2 `family=` params. */
  fonts: string[]
  /** Accent presets offered in the customiser; the first is the default. */
  accents: string[]
  vars: Record<string, string>
  css: string
}

const MONO = `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
const SANS = `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`

const common = {
  "--maxw": "1120px",
  "--radius": "16px",
  "--radius-sm": "10px",
  "--radius-lg": "28px",
  "--radius-btn": "999px",
  "--portrait-radius": "32px",
  "--font-mono": MONO,
}

export const THEMES: ThemeDef[] = [
  /* ------------------------------------------------------------ */
  {
    id: "professional",
    name: "Professional",
    tagline: "Clean, confident and recruiter-friendly.",
    bestFor: "Engineering, consulting, finance",
    dark: false,
    fonts: ["Inter:wght@400;500;600;700;800", "JetBrains+Mono:wght@500;600"],
    accents: ["#2563eb", "#0f766e", "#7c3aed", "#db2777", "#ea580c", "#0f172a"],
    vars: {
      ...common,
      "--bg": "#ffffff",
      "--surface": "#f8fafc",
      "--surface-2": "#eef2f7",
      "--text": "#0f172a",
      "--text-2": "#334155",
      "--muted": "#64748b",
      "--accent-2": "#1e3a8a",
      "--border": "#e2e8f0",
      "--border-strong": "#cbd5e1",
      "--nav-bg": "rgba(255,255,255,.82)",
      "--font-head": SANS,
      "--font-body": SANS,
      "--shadow": "0 8px 24px -12px rgba(15,23,42,.15)",
      "--shadow-lg": "0 24px 48px -20px rgba(15,23,42,.25)",
    },
    css: `
.hero::before{content:"";position:absolute;right:-10%;top:-30%;width:60%;height:140%;background:radial-gradient(closest-side,color-mix(in srgb,var(--accent) 14%,transparent),transparent);pointer-events:none}
.section:nth-of-type(even){background:var(--surface)}
.section:nth-of-type(even) .item,.section:nth-of-type(even) .card,.section:nth-of-type(even) .stat,.section:nth-of-type(even) .chip{background:#fff}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "futuristic",
    name: "Futuristic",
    tagline: "Dark mode, neon glow, sci-fi grid.",
    bestFor: "Developers, ML, Web3, gaming",
    dark: true,
    fonts: ["Space+Grotesk:wght@400;500;600;700", "JetBrains+Mono:wght@400;500;600"],
    accents: ["#00e5ff", "#a3ff12", "#ff2bd6", "#ffb800", "#7c5cff"],
    vars: {
      ...common,
      "--bg": "#05060b",
      "--surface": "rgba(255,255,255,.035)",
      "--surface-2": "rgba(255,255,255,.07)",
      "--text": "#e8f1ff",
      "--text-2": "#b4c0d6",
      "--muted": "#7d89a6",
      "--accent-2": "#ff2bd6",
      "--border": "rgba(255,255,255,.09)",
      "--border-strong": "rgba(255,255,255,.2)",
      "--nav-bg": "rgba(5,6,11,.7)",
      "--font-head": `"Space Grotesk", ${SANS}`,
      "--font-body": `"Space Grotesk", ${SANS}`,
      "--radius": "14px",
      "--radius-btn": "10px",
      "--portrait-radius": "50%",
      "--shadow": "0 0 0 1px color-mix(in srgb,var(--accent) 30%,transparent), 0 0 30px -8px color-mix(in srgb,var(--accent) 50%,transparent)",
      "--shadow-lg": "0 0 0 1px color-mix(in srgb,var(--accent) 40%,transparent), 0 0 48px -10px color-mix(in srgb,var(--accent) 60%,transparent)",
    },
    css: `
body{background-image:linear-gradient(rgba(0,229,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.05) 1px,transparent 1px);background-size:56px 56px;background-attachment:fixed}
.hero::before,.hero::after{content:"";position:absolute;width:520px;height:520px;border-radius:50%;filter:blur(110px);opacity:.35;pointer-events:none}
.hero::before{background:var(--accent);left:-200px;top:-160px}
.hero::after{background:var(--accent-2);right:-200px;bottom:-240px}
.eyebrow{font-family:var(--font-mono);text-transform:none;letter-spacing:0}
.eyebrow::before{content:">";width:auto;height:auto;background:none;box-shadow:none;border-radius:0}
.name{color:var(--accent);text-shadow:0 0 28px color-mix(in srgb,var(--accent) 55%,transparent)}
.role{color:var(--accent-2);font-family:var(--font-mono);font-size:clamp(15px,2vw,19px)}
.btn-primary{color:#05060b}
.section-num::before{content:"0x"}
.section-title{text-transform:uppercase;letter-spacing:.02em}
.chip{font-family:var(--font-mono);font-size:13px;border-radius:8px}
.portrait-inner{box-shadow:0 0 0 2px var(--accent),0 0 60px -6px var(--accent)}
.portrait::after{border-style:solid;border-color:color-mix(in srgb,var(--accent-2) 60%,transparent);animation:spin 18s linear infinite;border-width:1px 1px 0 0}
@keyframes spin{to{transform:rotate(360deg)}}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "playful",
    name: "Playful",
    tagline: "Chunky, bright and full of personality.",
    bestFor: "Design, marketing, content, students",
    dark: false,
    fonts: ["Fredoka:wght@500;600;700", "Nunito:wght@400;600;700;800"],
    accents: ["#ff5a5f", "#7b61ff", "#00a87e", "#ff8a00", "#1e90ff"],
    vars: {
      ...common,
      "--bg": "#fff8ef",
      "--surface": "#ffffff",
      "--surface-2": "#ffeedd",
      "--text": "#1f1d2b",
      "--text-2": "#3d3a50",
      "--muted": "#6e6a85",
      "--accent-2": "#ffd23f",
      "--border": "#1f1d2b",
      "--border-strong": "#1f1d2b",
      "--nav-bg": "rgba(255,248,239,.9)",
      "--font-head": `Fredoka, ${SANS}`,
      "--font-body": `Nunito, ${SANS}`,
      "--radius": "22px",
      "--radius-sm": "14px",
      "--radius-lg": "32px",
      "--portrait-radius": "38% 62% 55% 45% / 45% 40% 60% 55%",
      "--shadow": "5px 5px 0 #1f1d2b",
      "--shadow-lg": "8px 8px 0 #1f1d2b",
    },
    css: `
.nav{border-bottom-width:2px}
.item,.card,.stat,.contact-box,.chip,.contact-item,.btn{border-width:2px!important;border-style:solid;border-color:var(--border)}
.item,.card,.stat,.contact-box{box-shadow:var(--shadow)}
.item:hover,.card:hover{transform:translate(-3px,-3px);box-shadow:var(--shadow-lg)}
.btn-primary{box-shadow:4px 4px 0 #1f1d2b}
.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #1f1d2b}
.btn-ghost{background:#fff}
.chip:nth-child(4n+1){background:#ffd23f}.chip:nth-child(4n+2){background:#b8f2e6}.chip:nth-child(4n+3){background:#ffc2d1}.chip:nth-child(4n+4){background:#cdb4ff}
.chip:hover{color:var(--text);transform:rotate(-3deg) scale(1.05)}
.eyebrow{text-transform:none;letter-spacing:0;font-size:17px;font-family:var(--font-head)}
.eyebrow::before{display:none}
.name{font-weight:700;letter-spacing:-.02em}
.name::after{content:"";display:block;width:120px;height:14px;margin-top:10px;border-radius:999px;background:var(--accent-2)}
.hero::before{content:"";position:absolute;width:180px;height:180px;border-radius:50%;background:var(--accent-2);right:6%;top:40px;opacity:.6}
.hero::after{content:"";position:absolute;width:90px;height:90px;border-radius:24px;background:#b8f2e6;left:48%;bottom:30px;transform:rotate(18deg);border:2px solid #1f1d2b}
.portrait-inner{border:3px solid #1f1d2b;box-shadow:10px 10px 0 #1f1d2b}
.portrait::after{display:none}
.section-num{display:inline-grid;place-items:center;min-width:44px;height:44px;border-radius:14px;background:var(--accent);color:#fff;border:2px solid #1f1d2b;font-family:var(--font-head);font-size:16px}
.card-icon{border:2px solid #1f1d2b;background:var(--accent-2);color:#1f1d2b}
.stat b{color:var(--text)}
.stat:nth-child(1){background:#ffd23f}.stat:nth-child(2){background:#b8f2e6}.stat:nth-child(3){background:#ffc2d1}.stat:nth-child(4){background:#cdb4ff}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "minimal",
    name: "Minimal",
    tagline: "Quiet, typographic, one elegant column.",
    bestFor: "Writers, researchers, senior ICs",
    dark: false,
    fonts: ["Inter:wght@400;500;600;700", "JetBrains+Mono:wght@400;500"],
    accents: ["#111111", "#2563eb", "#b45309", "#047857", "#be123c"],
    vars: {
      ...common,
      "--maxw": "760px",
      "--bg": "#fbfbf9",
      "--surface": "transparent",
      "--surface-2": "#efefec",
      "--text": "#111111",
      "--text-2": "#3a3a3a",
      "--muted": "#77776f",
      "--accent-2": "#555555",
      "--border": "#e6e6e1",
      "--border-strong": "#cfcfc8",
      "--nav-bg": "rgba(251,251,249,.85)",
      "--font-head": SANS,
      "--font-body": SANS,
      "--radius": "0px",
      "--radius-sm": "8px",
      "--radius-lg": "0px",
      "--radius-btn": "8px",
      "--portrait-radius": "50%",
      "--shadow": "none",
      "--shadow-lg": "none",
    },
    css: `
.hero{padding:88px 0 40px}
.hero .wrap{grid-template-columns:1fr;gap:28px}
.portrait{order:-1;justify-self:start;width:88px}
.portrait::after{display:none}
.portrait-inner{font-size:30px;box-shadow:none}
.eyebrow{display:none}
.name{font-size:clamp(36px,6vw,52px);font-weight:700;margin-top:0}
.tagline{font-size:20px;color:var(--text-2)}
.btn-primary{box-shadow:none}
.section{padding:56px 0;border-top:1px solid var(--border)}
.section-head{margin-bottom:28px}
.section-num{display:none}
.section-title{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.14em;color:var(--muted)}
.about-grid{grid-template-columns:1fr;gap:28px}
.stats{grid-template-columns:repeat(4,1fr)}
.stat{padding:0;border:0}
.stat b{font-size:28px;color:var(--text)}
.chip{background:none;border:0;padding:0 14px 0 0;color:var(--text-2)}
.chip:not(:last-child)::after{content:"·";margin-left:14px;color:var(--muted)}
.chip:hover{transform:none}
.item{border:0;padding:0 0 28px;grid-template-columns:150px 1fr;border-bottom:1px solid var(--border);border-radius:0}
.item:hover{box-shadow:none}
.list{gap:28px}
.item-title{font-size:18px}
.item-sub{color:var(--text-2);font-weight:500}
.cards{grid-template-columns:1fr;gap:0}
.card{border:0;border-bottom:1px solid var(--border);padding:22px 0;border-radius:0}
.card:hover{transform:none;box-shadow:none}
.card-icon{display:none}
.card h3{margin-top:0;font-size:18px}
.contact-box{border:0;padding:0;text-align:left;background:none}
.contact-box .cta{justify-content:flex-start}
.contact-box .section-title{font-size:13px}
.contact-box > p{margin-left:0}
.contact-item{background:none}
@media (max-width:760px){.stats{grid-template-columns:repeat(2,1fr)}}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Magazine-style serif with a printed feel.",
    bestFor: "Product, UX, journalism, humanities",
    dark: false,
    fonts: ["Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..700", "Inter:wght@400;500;600"],
    accents: ["#b4232c", "#1d4ed8", "#14532d", "#9a3412", "#111111"],
    vars: {
      ...common,
      "--bg": "#f5f0e6",
      "--surface": "#fbf8f1",
      "--surface-2": "#ebe4d4",
      "--text": "#1c1917",
      "--text-2": "#44403c",
      "--muted": "#78716c",
      "--accent-2": "#d97706",
      "--border": "#d9d0bd",
      "--border-strong": "#1c1917",
      "--nav-bg": "rgba(245,240,230,.9)",
      "--font-head": `Fraunces, Georgia, "Times New Roman", serif`,
      "--font-body": SANS,
      "--radius": "4px",
      "--radius-sm": "4px",
      "--radius-lg": "6px",
      "--radius-btn": "4px",
      "--portrait-radius": "4px",
      "--shadow": "none",
      "--shadow-lg": "0 20px 40px -24px rgba(28,25,23,.35)",
    },
    css: `
.nav{border-bottom:2px solid var(--text)}
.brand{font-style:italic;font-size:21px}
.hero{padding:80px 0 72px;border-bottom:2px solid var(--text)}
.name{font-weight:500;font-style:italic;font-size:clamp(48px,8.4vw,104px);letter-spacing:-.04em}
.eyebrow{color:var(--text);font-family:var(--font-body)}
.eyebrow::before{border-radius:0;background:var(--accent);box-shadow:none}
.role{font-family:var(--font-head);font-style:italic;color:var(--accent)}
.portrait-inner{filter:grayscale(.15) contrast(1.05)}
.portrait::after{border:2px solid var(--text);border-radius:4px;inset:12px -12px -12px 12px}
.section{border-top:0}
.section .wrap{display:grid;grid-template-columns:240px minmax(0,1fr);gap:48px}
.section-head{flex-direction:column;gap:4px;margin:0;position:sticky;top:96px;align-self:start}
.section-num{font-family:var(--font-head);font-style:italic;font-size:44px;font-weight:400;line-height:1}
.section-title{font-weight:600;font-size:28px}
.section + .section .wrap{border-top:1px solid var(--border);padding-top:72px}
.section{padding:0 0 72px}
.hero + .section{padding-top:72px}
.about-grid{grid-template-columns:1fr}
.about-text{font-family:var(--font-head);font-size:24px;line-height:1.5;color:var(--text)}
.about-text::first-letter{float:left;font-size:4.2em;line-height:.85;padding:6px 10px 0 0;color:var(--accent);font-weight:700}
.stats{grid-template-columns:repeat(4,1fr)}
.stat{background:none;border:0;border-top:2px solid var(--text);border-radius:0;padding:14px 0 0}
.stat b{color:var(--text);font-weight:500}
.item{background:none;border:0;border-top:1px solid var(--border);border-radius:0;padding:24px 0 0;grid-template-columns:150px 1fr}
.item:first-child{border-top:0;padding-top:0}
.item:hover{box-shadow:none}
.item-title{font-size:24px;font-weight:600}
.chip{background:none;border-color:var(--text);border-radius:2px}
.card{background:var(--surface)}
.card-icon{display:none}
.card h3{margin-top:0;font-size:24px}
.contact-box{background:var(--text);color:var(--bg);border:0}
.contact-box .section-title{color:var(--bg);font-style:italic;font-weight:500}
.contact-box > p{color:#d6d3d1}
.contact-box .btn-ghost{color:var(--bg);border-color:#57534e}
.contact-item{background:#292524;border-color:#44403c;color:var(--bg)}
.contact-item small{color:#a8a29e}
.section#contact .wrap{display:block}
@media (max-width:900px){.section .wrap{grid-template-columns:1fr;gap:28px}.section-head{position:static}.stats{grid-template-columns:repeat(2,1fr)}}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "bento",
    name: "Bento",
    tagline: "Everything on one screen, in tidy tiles.",
    bestFor: "Startups, PMs, full-stack generalists",
    dark: false,
    fonts: ["Plus+Jakarta+Sans:wght@400;500;600;700;800", "JetBrains+Mono:wght@500"],
    accents: ["#6d28d9", "#0ea5e9", "#16a34a", "#e11d48", "#f97316"],
    vars: {
      ...common,
      "--bg": "#eeeeea",
      "--surface": "#f6f6f3",
      "--surface-2": "#ececE7",
      "--text": "#18181b",
      "--text-2": "#3f3f46",
      "--muted": "#71717a",
      "--accent-2": "#f472b6",
      "--border": "#e4e4df",
      "--border-strong": "#d4d4cf",
      "--nav-bg": "rgba(238,238,234,.85)",
      "--font-head": `"Plus Jakarta Sans", ${SANS}`,
      "--font-body": `"Plus Jakarta Sans", ${SANS}`,
      "--radius": "20px",
      "--radius-lg": "28px",
      "--portrait-radius": "24px",
      "--shadow": "0 6px 20px -12px rgba(0,0,0,.15)",
      "--shadow-lg": "0 18px 40px -20px rgba(0,0,0,.25)",
    },
    css: `
.nav{border-bottom:0}
main{max-width:1180px;margin:0 auto;padding:12px 16px 16px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
main > .section,main > .hero{grid-column:span 6;background:#fff;border:0;border-radius:28px;padding:40px;min-width:0}
main > .section .wrap,main > .hero .wrap{padding:0;max-width:none}
.hero{grid-column:span 6;padding:48px}
.hero .wrap{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
#about{grid-column:span 4}
#skills{grid-column:span 2}
#experience{grid-column:span 6}
#education,#leadership{grid-column:span 3}
#achievements{grid-column:span 3}
#contact{grid-column:span 6;background:var(--accent);color:var(--on-accent)}
.section-head{margin-bottom:24px}
.section-title{font-size:24px}
.section-num{display:none}
.about-grid{grid-template-columns:1fr;gap:24px}
.about-text{font-size:17px}
.stats{grid-template-columns:repeat(4,1fr)}
.stat{border:0;background:var(--surface)}
.stat b{font-size:28px}
.chip{background:var(--surface);border:0;font-size:14px;padding:7px 14px}
.item{background:var(--surface);border:0;padding:22px;grid-template-columns:150px 1fr}
#education .item,#leadership .item{grid-template-columns:1fr;gap:4px}
.cards{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.card{background:var(--surface);border:0}
.contact-box{background:transparent;border:0;padding:24px 0;color:inherit}
.contact-box > p{color:color-mix(in srgb,var(--on-accent) 80%,transparent)}
#contact .btn-primary{background:var(--on-accent);color:var(--accent)}
#contact .btn-ghost{color:var(--on-accent);border-color:color-mix(in srgb,var(--on-accent) 40%,transparent)}
.contact-item{background:color-mix(in srgb,var(--on-accent) 12%,transparent);border-color:transparent;color:var(--on-accent)}
.contact-item small{color:color-mix(in srgb,var(--on-accent) 70%,transparent)}
.contact-item .ci-icon{background:color-mix(in srgb,var(--on-accent) 18%,transparent);color:var(--on-accent)}
.footer{border:0}
@media (max-width:900px){main > .section,#about,#skills,#education,#leadership,#achievements{grid-column:span 6} main > .section,main > .hero{padding:28px} .stats{grid-template-columns:repeat(2,1fr)} .item{grid-template-columns:1fr}}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "terminal",
    name: "Terminal",
    tagline: "A portfolio that boots like a shell.",
    bestFor: "Backend, DevOps, security, hackers",
    dark: true,
    fonts: ["JetBrains+Mono:wght@400;500;700;800"],
    accents: ["#4ade80", "#fbbf24", "#38bdf8", "#f472b6", "#e5e5e5"],
    vars: {
      ...common,
      "--maxw": "980px",
      "--bg": "#0b0d0c",
      "--surface": "#111513",
      "--surface-2": "#18201b",
      "--text": "#d7e0da",
      "--text-2": "#aab6ae",
      "--muted": "#6b7a70",
      "--accent-2": "#22d3ee",
      "--border": "#1f2a23",
      "--border-strong": "#2e3d33",
      "--nav-bg": "rgba(11,13,12,.85)",
      "--font-head": MONO,
      "--font-body": MONO,
      "--radius": "6px",
      "--radius-sm": "4px",
      "--radius-lg": "8px",
      "--radius-btn": "4px",
      "--portrait-radius": "6px",
      "--shadow": "none",
      "--shadow-lg": "0 0 0 1px var(--accent)",
    },
    css: `
body{font-size:15px}
body::after{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px)}
.brand .mark{background:transparent;color:var(--accent);border:1px solid var(--accent)}
.brand span:last-child::before{content:"~/";color:var(--muted)}
.nav-links a::before{content:"./";color:var(--muted)}
.nav-links a:hover,.nav-links a.active{background:transparent;color:var(--accent)}
.hero .wrap{grid-template-columns:1fr;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:56px 32px 40px;position:relative}
.hero .wrap::before{content:"● ● ●";position:absolute;top:12px;left:16px;font-size:10px;letter-spacing:4px;color:var(--muted)}
.portrait{display:none}
.eyebrow{color:var(--muted);text-transform:none;letter-spacing:0;font-weight:400}
.eyebrow::before{content:"$ whoami";width:auto;height:auto;border-radius:0;background:none;box-shadow:none;color:var(--accent)}
.eyebrow span{display:none}
.name{font-size:clamp(32px,5.6vw,60px);font-weight:800;letter-spacing:-.04em;color:var(--accent)}
.name::after{content:"_";animation:blink 1s steps(1) infinite;margin-left:4px}
@keyframes blink{50%{opacity:0}}
.role::before{content:"# ";color:var(--muted)}
.tagline{font-size:16px}
.btn{font-weight:500}
.btn-primary{color:#0b0d0c;box-shadow:none}
.btn-primary::before{content:"$ "}
.section{border-top:0;padding:56px 0}
.section-head{gap:10px}
.section-num{color:var(--muted);font-weight:400}
.section-num::before{content:"["}.section-num::after{content:"]"}
.section-title{font-size:clamp(20px,2.8vw,26px);font-weight:700;color:var(--accent)}
.section-title::before{content:"cat ";color:var(--muted);font-weight:400}
.section-title::after{content:".md";color:var(--muted);font-weight:400}
.about-text{font-size:16px}
.stat b{font-size:28px}
.chip{border-radius:4px;font-size:13px;padding:6px 12px}
.chip::before{content:"+ ";color:var(--accent)}
.item{grid-template-columns:170px 1fr}
.item-title{font-size:17px}
.item-sub{color:var(--accent-2)}
.card h3{font-size:17px}
.card-icon{background:transparent;border:1px solid var(--border-strong)}
.contact-box{text-align:left}
.contact-box .section-title{font-size:clamp(24px,4vw,36px)}
.contact-box .section-title::before{content:"$ echo ";color:var(--muted);font-weight:400}
.contact-box .section-title::after{content:none}
.contact-box .cta{justify-content:flex-start}
.contact-box > p{margin-left:0}
`,
  },
  /* ------------------------------------------------------------ */
  {
    id: "aurora",
    name: "Aurora",
    tagline: "Glassy cards over a glowing gradient sky.",
    bestFor: "Creatives, frontend, AI, founders",
    dark: true,
    fonts: ["Sora:wght@400;500;600;700;800", "JetBrains+Mono:wght@500"],
    accents: ["#a78bfa", "#22d3ee", "#f472b6", "#34d399", "#fbbf24"],
    vars: {
      ...common,
      "--bg": "#070718",
      "--surface": "rgba(255,255,255,.055)",
      "--surface-2": "rgba(255,255,255,.09)",
      "--text": "#f4f3ff",
      "--text-2": "#c9c7e6",
      "--muted": "#8f8cb5",
      "--accent-2": "#22d3ee",
      "--border": "rgba(255,255,255,.1)",
      "--border-strong": "rgba(255,255,255,.22)",
      "--nav-bg": "rgba(7,7,24,.55)",
      "--font-head": `Sora, ${SANS}`,
      "--font-body": `Sora, ${SANS}`,
      "--radius": "22px",
      "--radius-lg": "32px",
      "--portrait-radius": "50%",
      "--shadow": "0 20px 50px -20px rgba(0,0,0,.6)",
      "--shadow-lg": "0 30px 60px -20px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.12)",
    },
    css: `
body::before{content:"";position:fixed;inset:-20%;z-index:-1;background:radial-gradient(40% 35% at 20% 20%,color-mix(in srgb,var(--accent) 55%,transparent),transparent 70%),radial-gradient(35% 30% at 80% 30%,color-mix(in srgb,var(--accent-2) 45%,transparent),transparent 70%),radial-gradient(45% 40% at 50% 90%,rgba(236,72,153,.35),transparent 70%);filter:blur(40px);animation:drift 22s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate3d(4%,-3%,0) rotate(8deg) scale(1.08)}}
.nav{border-bottom-color:rgba(255,255,255,.06)}
.item,.card,.stat,.contact-box,.chip,.contact-item{backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.name{background:linear-gradient(120deg,#fff 20%,var(--accent) 60%,var(--accent-2));-webkit-background-clip:text;background-clip:text;color:transparent}
.eyebrow{color:var(--text-2)}
.btn-primary{background:linear-gradient(120deg,var(--accent),var(--accent-2));color:#0b0b1f}
.btn-ghost{background:rgba(255,255,255,.06);border-color:var(--border)}
.section{border-top:0}
.section-num{display:none}
.section-title{background:linear-gradient(120deg,#fff,var(--text-2));-webkit-background-clip:text;background-clip:text;color:transparent}
.portrait-inner{box-shadow:0 0 0 6px rgba(255,255,255,.08),0 0 80px -10px var(--accent)}
.portrait::after{border:0;background:conic-gradient(from 0deg,var(--accent),var(--accent-2),var(--accent));filter:blur(28px);opacity:.6;z-index:-1;border-radius:50%}
.contact-box{background:linear-gradient(140deg,rgba(255,255,255,.09),rgba(255,255,255,.03))}
.contact-item{background:rgba(255,255,255,.04)}
`,
  },
]

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, ThemeDef>

export function getTheme(id: string | null | undefined): ThemeDef {
  return THEME_MAP[id as ThemeId] ?? THEMES[0]!
}

/** Pick black or white text for a given background colour. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return "#ffffff"
  const n = parseInt(m[1]!, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return L > 0.45 ? "#0b0b0f" : "#ffffff"
}

export function fontsHref(theme: ThemeDef) {
  return `https://fonts.googleapis.com/css2?${theme.fonts.map((f) => `family=${f}`).join("&")}&display=swap`
}
