import type { ExperienceItem } from "@/data/portfolio";

export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="border-b border-[var(--border)] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--accent)] uppercase">
          Experience &amp; Leadership
        </p>
        <h2 id="experience-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Organizations, mentorship, and programs
        </h2>

        <ol className="mt-10 space-y-8 border-l border-[var(--border-strong)] pl-6">
          {items.map((item) => (
            <li key={item.id} className="relative">
              <span
                className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-base font-semibold text-[var(--ink)]">{item.organization}</h3>
                <span className="font-mono-code text-xs text-[var(--ink-muted)]">{item.period}</span>
              </div>
              <p className="mt-0.5 text-sm font-medium text-[var(--accent)]">{item.role}</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">{item.summary}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Highlights">
                {item.tags.map((tag) => (
                  <li
                    key={tag}
                    className="font-mono-code rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
