import { ArrowLeft, FileText, Info, Scale, Shield } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/config/brand";
import { CareyLogo } from "./CareyLogo";

export interface LegalSectionItem {
  id: string;
  title: string;
}

interface LegalDocumentShellProps {
  docType: "privacy" | "terms";
  title: string;
  subtitle: string;
  effectiveDateLabel: string;
  draftNotice: string;
  sections: LegalSectionItem[];
  children: ReactNode;
}

export function LegalDocumentShell({
  docType,
  title,
  subtitle,
  effectiveDateLabel,
  draftNotice,
  sections,
  children,
}: LegalDocumentShellProps) {
  const isPrivacy = docType === "privacy";

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink pb-[env(safe-area-inset-bottom)]">
      {/* Skip to main document for keyboard & screen reader users */}
      <a
        href="#legal-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-card focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-neel focus:shadow-lg focus:border focus:border-neel"
      >
        Skip to document content
      </a>

      {/* Header */}
      <header className="bg-card border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/login"
            className="inline-flex items-center rounded-[6px] p-0.5 shrink-0"
            aria-label={`${BRAND.name} — Return to sign in`}
          >
            <CareyLogo variant="primary" size="sm" />
          </Link>

          <nav
            aria-label="Legal page navigation"
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href="/login"
              className="carey-btn carey-btn-secondary min-h-[44px] px-3.5 py-2 text-[14px] bg-kora shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Sign in</span>
            </Link>
            <Link
              href="/demo"
              className="carey-btn carey-btn-secondary min-h-[44px] px-3.5 py-2 text-[14px] bg-card shrink-0"
            >
              <span>Demo Mode</span>
            </Link>
          </nav>
        </div>
      </header>

      <main id="legal-main" className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Document switcher + metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div
            className="inline-flex flex-wrap items-center gap-1.5 rounded-[10px] bg-card border border-stone p-1"
            role="navigation"
            aria-label="Switch legal document"
          >
            <Link
              href="/privacy"
              aria-current={isPrivacy ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-[7px] text-[14px] font-semibold transition-colors ${
                isPrivacy
                  ? "bg-neel text-white"
                  : "text-mist hover:text-ink hover:bg-kora-deep"
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>Privacy Policy</span>
            </Link>
            <Link
              href="/terms"
              aria-current={!isPrivacy ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-[7px] text-[14px] font-semibold transition-colors ${
                !isPrivacy
                  ? "bg-neel text-white"
                  : "text-mist hover:text-ink hover:bg-kora-deep"
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>Terms &amp; Conditions</span>
            </Link>
          </div>

          <p className="text-[13px] font-medium text-mist">
            Status: <span className="text-ink font-semibold">{effectiveDateLabel}</span>
          </p>
        </div>

        {/* Hero / Title block */}
        <div className="carey-surface p-5 sm:p-8 mb-6">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-[10px] bg-neel-tint text-neel flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.2] text-ink break-words">
                {title}
              </h1>
              <p className="text-[15px] sm:text-[16px] text-ink-2 leading-[1.55] mt-2 max-w-3xl">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Transparent draft / legal-placeholder disclosure */}
          <div
            role="note"
            className="mt-5 rounded-[10px] bg-haldi-soft border border-haldi px-4 py-3.5 flex items-start gap-2.5 text-[14px] text-ink leading-[1.5]"
          >
            <Info className="w-4 h-4 text-haldi-deep shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
            <p className="min-w-0 break-words">{draftNotice}</p>
          </div>
        </div>

        {/* Two-column layout on desktop: sticky table of contents + readable article */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <nav
              aria-label="Document sections"
              className="carey-surface p-4 sm:p-5"
            >
              <h2 className="font-display text-[15px] font-bold text-ink mb-3">
                On this page
              </h2>
              <ol className="space-y-1.5 text-[13.5px] leading-[1.45]">
                {sections.map((section, idx) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-baseline gap-2 rounded-[6px] px-2 py-1.5 text-ink-2 hover:text-neel hover:bg-kora-deep transition-colors break-words"
                    >
                      <span className="font-mono text-[12px] text-mist shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="lg:col-span-8 carey-surface p-5 sm:p-8 space-y-8 text-[15px] sm:text-[15.5px] leading-[1.68] text-ink-2">
            {children}
          </article>
        </div>
      </main>

      {/* Public legal footer */}
      <footer className="border-t border-line bg-card/70 mt-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-mist">
          <p className="min-w-0">
            <span className="font-semibold text-ink">{BRAND.name}</span> &middot;{" "}
            {BRAND.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/login" className="text-neel font-medium hover:underline">
              Sign in
            </Link>
            <Link href="/demo" className="text-neel font-medium hover:underline">
              Demo Mode
            </Link>
            <Link href="/privacy" className="text-neel font-medium hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-neel font-medium hover:underline">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
