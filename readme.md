# LaunchMyFolio — AI-Powered Resume-to-Portfolio Generator

**Turn any PDF resume into a live, deployable portfolio website in under 60 seconds.**

 **Live:** [launchmyfolio.vercel.app](https://launchmyfolio.vercel.app)  
 **Users:** 1,500+  
 **Status:** Active & maintained

---

## The Problem

Students and early-career professionals need portfolio websites but most don't know HTML/CSS, and tools like WordPress are overkill. They already have a resume — the information exists, it just needs to be transformed.

**LaunchMyFolio** automates the entire pipeline: upload a PDF resume → AI extracts and structures the data → a clean, professional portfolio website is generated — ready to deploy.

---

## How It Works

```
PDF Resume  →  Text Extraction  →  LLM Structured Parsing  →  Portfolio Generation
   ↑                                     ↑                            ↑
 PyPDF2                        LangChain + Groq API              HTML/CSS/JS
                               Pydantic Schema Enforcement        Template Engine
```

1. **Upload** — User uploads a PDF resume (up to 10MB, text-based)
2. **Parse** — Text is extracted and sent to Groq's LLM via LangChain
3. **Structure** — Pydantic models enforce a strict JSON schema on LLM output (name, experience, projects, skills, education)
4. **Generate** — Structured data is injected into portfolio templates, producing complete HTML/CSS/JS
5. **Preview & Download** — User gets a live preview and can download the generated site

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Flask (Python) |
| **AI Pipeline** | LangChain + Groq API (Llama 3) |
| **Schema Enforcement** | Pydantic models |
| **PDF Processing** | PyPDF2 |
| **Frontend** | React, Tailwind CSS |
| **Deployment** | Vercel (frontend), Render (backend) |

---

## Key Technical Decisions

### Why Pydantic for schema enforcement?
Raw LLM outputs are unpredictable — skills bleed into experience sections, fields get merged, JSON structures break. Pydantic models enforce a strict contract on the output, so downstream template generation never receives malformed data. This was the single biggest reliability improvement.

### Why Groq over OpenAI?
Latency. Users are waiting for output in real-time. Groq's inference speed (via Llama 3) keeps the full pipeline under 15 seconds, compared to 30–45s with GPT-4 class models. For a structured extraction task, the quality difference is negligible.

### Why LangChain?
Prompt templating, output parsing, and retry logic in one abstraction. The alternative was raw API calls with manual JSON parsing and error handling — LangChain eliminated ~200 lines of boilerplate.

---

## What Broke (and How I Fixed It)

**PDF Parsing** — Resumes come in wildly inconsistent formats: multi-column layouts, tables, embedded images, non-standard fonts. Early versions failed silently on anything beyond single-column text. Fixed by adding layout detection heuristics and fallback extraction paths.

**LLM Output Instability** — Even with detailed prompts, the LLM would occasionally return malformed JSON or merge distinct sections. Fixed with Pydantic validation + automatic retry logic (up to 3 attempts with progressively simplified prompts).

**Template Injection Edge Cases** — Special characters in user data (quotes, ampersands, Unicode) broke HTML generation. Fixed with proper escaping and sanitization in the template engine.

---

## Local Setup

```bash
# Clone the repository
git clone https://github.com/krish-arya/resume-parser-frontend--1-.git
cd resume-parser-frontend--1-

cd frontend
pnpm install

# Claude credentials for parsing + "Improve with AI" (server-side only)
echo "ANTHROPIC_API_KEY=your_key_here" > .env.local

pnpm dev   # http://localhost:3000
```

The frontend is self-contained. Each API route calls Claude Sonnet 5.5 with a strict output schema:

| Route | What it does |
|-------|--------------|
| `/api/parse` | Reads the whole PDF (every page, up to 4 MB) into structured résumé data |
| `/api/improve` | Powers the "Improve with AI" rewrite buttons |
| `/api/tailor` | Scores the résumé against a job description, lists strengths and gaps, and suggests rewrites. It never invents facts, and the user picks which rewrites to apply |
| `/api/case-study` | Drafts a case study from a project plus the user's notes. Missing details are marked `[like this]` |

Portfolios are React components (`frontend/lib/site/`) rendered to static HTML in the browser,
for both the live preview and the ZIP download. The download has `index.html`, one
`work/<slug>.html` page per case study, `styles.css` and `script.js`. The matching PDF résumé is
built in the browser with `@react-pdf/renderer` (`frontend/lib/pdf/`). It uses Inter, which is
bundled under the OFL in `frontend/public/fonts`. On Vercel, set `ANTHROPIC_API_KEY` in the
project's environment variables.

The legacy Flask + Groq backend in `backend/` (now reading every PDF page) still works on its own:

```bash
cd backend && pip install -r requirements.txt
export GROQ_API_KEY=your_key_here
python app.py
```

---

## Project Structure

```
├── app.py                  # Flask application entry point
├── resume_parser/
│   ├── extractor.py        # PDF text extraction logic
│   ├── llm_chain.py        # LangChain pipeline + Groq integration
│   └── schemas.py          # Pydantic models for structured output
├── templates/
│   └── portfolio/          # HTML/CSS/JS portfolio templates
├── frontend/               # React frontend
│   ├── src/
│   └── public/
├── requirements.txt
└── README.md
```

---

## What I Learned

The hard part of building with LLMs isn't the AI — it's making the output **predictable enough** to build a real product on top of. Schema enforcement and input preprocessing matter more than model selection. Groq vs OpenAI vs Anthropic is a minor decision compared to "how do I guarantee valid JSON every single time?"

---
