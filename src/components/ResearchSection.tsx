import { ArrowUpRight, BookOpen } from "lucide-react";
import type { ResearchItem } from "@/data/portfolio";

export function ResearchSection({ items }: { items: ResearchItem[] }) {
  return (
    <section id="research" aria-labelledby="research-heading" className="border-b border-[var(--border)] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--accent)] uppercase">
          Selected Research
        </p>
        <h2 id="research-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Applied Information Systems studies
        </h2>

        <div className="mt-8 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          {items.map((paper) => {
            const hasLink = paper.link && paper.link !== "[TODO]";
            return (
              <article key={paper.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-code inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-medium text-[var(--accent)]">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        {paper.method}
                      </span>
                      <span className="font-mono-code text-[var(--ink-muted)]">{paper.scope}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--ink)] sm:text-lg">{paper.title}</h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">{paper.summary}</p>
                  </div>

                  <div className="shrink-0">
                    {hasLink ? (
                      <a
                        href={paper.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <span>Read Paper</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono-code inline-flex min-h-11 items-center text-xs text-[var(--ink-muted)]">
                        Paper link: [TODO]
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
