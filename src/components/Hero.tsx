import { ArrowDownRight, Github, Mail, MapPin } from "lucide-react";
import type { PortfolioData } from "@/data/portfolio";

export function Hero({ data }: { data: PortfolioData }) {
  return (
    <section id="top" aria-labelledby="hero-heading" className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-code">{data.statusBadge}</span>
        </div>

        <h1
          id="hero-heading"
          className="mt-6 max-w-3xl text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl sm:leading-[1.1]"
        >
          {data.headline}
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">{data.bio}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#projects"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
          >
            <span>View Projects</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={data.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>GitHub</span>
          </a>

          <a
            href={`mailto:${data.email}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Email</span>
          </a>
        </div>

        <div className="mt-8 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-code">{data.location}</span>
        </div>
      </div>
    </section>
  );
}
