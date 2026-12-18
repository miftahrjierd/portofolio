"use client";

import { Check, Copy, Github, Linkedin, Mail } from "lucide-react";
import { useState } from "react";
import type { PortfolioData } from "@/data/portfolio";

export function FooterContact({ data }: { data: PortfolioData }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const handleCopy = async () => {
    setCopyError(false);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(data.email);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3000);
      } else {
        setCopyError(true);
      }
    } catch {
      setCopyError(true);
    }
  };

  return (
    <footer id="contact" className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--accent)] uppercase">Contact</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            Let&apos;s build something dependable
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
            Open for web development internships, robotics software collaboration, and applied research discussions.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${data.email}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{data.email}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-2 min-h-5 text-xs text-[var(--ink-muted)]" aria-live="polite">
            {copied
              ? "Email address copied to clipboard."
              : copyError
                ? `Clipboard unavailable. Copy manually: ${data.email}`
                : ""}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-sm text-[var(--ink-muted)]">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={data.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={data.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </div>
            <p className="font-mono-code text-xs">&copy; 2026 {data.name}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
