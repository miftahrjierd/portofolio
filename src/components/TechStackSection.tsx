import type { TechCategory } from "@/data/portfolio";

export function TechStackSection({ categories }: { categories: TechCategory[] }) {
  return (
    <section id="stack" aria-labelledby="stack-heading" className="border-b border-[var(--border)] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--accent)] uppercase">Tech Stack</p>
        <h2 id="stack-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Tools and technologies
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {categories.map((group) => (
            <div key={group.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h3 className="font-mono-code text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                {group.title}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="font-mono-code rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs text-[var(--ink)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
