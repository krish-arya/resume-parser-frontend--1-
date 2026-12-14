import Logo from "@/components/logo"

const REPO_URL = "https://github.com/krish-arya/resume-parser-frontend--1-"

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Templates", href: "#templates" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: REPO_URL, external: true },
      { label: "Source code", href: REPO_URL, external: true },
      { label: "Report an issue", href: `${REPO_URL}/issues`, external: true },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "krisharya2k5@gmail.com", href: "mailto:krisharya2k5@gmail.com" },
      { label: "mvibhuti82@gmail.com", href: "mailto:mvibhuti82@gmail.com" },
      { label: "kashikamalhotra4@gmail.com", href: "mailto:kashikamalhotra4@gmail.com" },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper-raised">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              Turn your PDF resume into a polished, deployable portfolio website in under a minute.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider text-ink-faint">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...("external" in l && l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="break-all text-sm text-ink-soft transition-colors hover:text-flame-600"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} LaunchMyFolio. All rights reserved.</p>
          <p>Your resume is never stored. Drafts stay in your browser.</p>
        </div>
      </div>
    </footer>
  )
}
