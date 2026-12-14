import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Bricolage_Grotesque } from "next/font/google"
import { Analytics } from "@vercel/analytics/react"
import { ToastProvider } from "@/components/toaster"
import "./globals.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  title: "LaunchMyFolio — Turn your resume into a portfolio website",
  description:
    "Upload a PDF resume and get a polished, deployable portfolio website in under a minute. AI-parsed, fully editable, free to download.",
  openGraph: {
    title: "LaunchMyFolio — Resume to portfolio in 60 seconds",
    description: "Upload a PDF resume and get a polished, deployable portfolio website in under a minute.",
    url: "https://launchmyfolio.vercel.app",
    siteName: "LaunchMyFolio",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#fbfaf7",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-screen font-sans">
        <ToastProvider>{children}</ToastProvider>
        <Analytics />
      </body>
    </html>
  )
}
