"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Github, Menu, X } from "lucide-react"
import Logo from "@/components/logo"
import { cn } from "@/lib/utils"

const REPO_URL = "https://github.com/krish-arya/resume-parser-frontend--1-"

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#templates", label: "Templates" },
  { href: "#faq", label: "FAQ" },
]

interface HeaderProps {
  /** "landing" shows marketing nav; "app" shows a minimal bar while the user is mid-flow. */
  variant?: "landing" | "app"
  onLogoClick?: () => void
  onGetStarted?: () => void
}

export default function Header({ variant = "landing", onLogoClick, onGetStarted }: HeaderProps) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-200",
        scrolled ? "border-b border-line bg-paper/80 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="container flex h-16 items-center justify-between">
        <button onClick={onLogoClick} className="rounded-lg" aria-label="LaunchMyFolio home">
          <Logo />
        </button>

        {variant === "landing" ? (
          <>
            <nav className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} className="btn-ghost">
                  {n.label}
                </a>
              ))}
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost" aria-label="GitHub">
                <Github className="h-4 w-4" />
              </a>
              <button onClick={onGetStarted} className="btn-primary ml-2">
                Build my portfolio <ArrowRight className="h-4 w-4" />
              </button>
            </nav>

            <button
              className="btn-ghost -mr-2 p-2 md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            <Github className="h-4 w-4" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        )}
      </div>

      {variant === "landing" && open && (
        <div className="animate-fade-in border-t border-line bg-paper md:hidden">
          <nav className="container flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="btn-ghost justify-start">
                {n.label}
              </a>
            ))}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost justify-start">
              <Github className="h-4 w-4" /> GitHub
            </a>
            <button
              onClick={() => {
                setOpen(false)
                onGetStarted?.()
              }}
              className="btn-primary mt-2"
            >
              Build my portfolio <ArrowRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
