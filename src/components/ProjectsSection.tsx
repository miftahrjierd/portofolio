"use client";

import Image from "next/image";
import { ArrowUpRight, FolderGit2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ProjectCategory, ProjectItem } from "@/data/portfolio";

const CATEGORIES: Array<"All" | ProjectCategory> = ["All", "Web & Product", "Robotics", "Experiments"];

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProjectCategory>("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filtered =
    selectedCategory === "All" ? projects : projects.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="border-b border-[var(--border)] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--accent)] uppercase">
              Featured Projects
            </p>
            <h2 id="projects-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Selected engineering work
            </h2>
          </div>

          <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`min-h-11 rounded-md border px-3.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm text-[var(--ink-muted)]">No projects in this category yet.</p>
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="mt-4 inline-flex min-h-11 items-center rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((project, index) => {
              const isFeatured = selectedCategory === "All" && index === 0;
              const hasRepo = project.repoUrl && project.repoUrl !== "[TODO]";
              return (
                <article
                  key={project.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--border-strong)] ${
                    isFeatured ? "md:col-span-2 md:grid md:grid-cols-[1.15fr_1fr]" : ""
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)] md:aspect-auto md:min-h-[220px] md:border-r md:border-b-0">
                    <Image
                      src={project.image}
                      alt={`${project.title} preview`}
                      fill
                      sizes={isFeatured ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 45vw, 100vw"}
                      className={
                        project.imageFit === "contain"
                          ? "object-contain p-8 transition-transform duration-300 group-hover:scale-[1.03]"
                          : "object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      }
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="font-mono-code text-[var(--accent)]">{project.category}</span>
                      <span className="font-mono-code">{project.year}</span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-[var(--ink)]">{project.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">{project.summary}</p>
                    <p className="font-mono-code mt-3 text-xs text-[var(--ink-muted)]">Role: {project.role}</p>

                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
                      {project.techStack.map((tech) => (
                        <li
                          key={tech}
                          className="font-mono-code rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <span>Case Study</span>
                      </button>

                      {hasRepo ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
                        >
                          <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Repository</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="font-mono-code px-2 text-xs text-[var(--ink-muted)]">Repo: [TODO]</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveProject(null);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 sm:p-6">
              <div>
                <p className="font-mono-code text-xs text-[var(--accent)]">
                  {activeProject.category} · {activeProject.role} · {activeProject.year}
                </p>
                <h3 id="project-modal-title" className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)]">
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <h4 className="font-mono-code text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  Problem
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]">{activeProject.details.problem}</p>
              </div>

              <div>
                <h4 className="font-mono-code text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  Solution
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]">{activeProject.details.solution}</p>
              </div>

              <div>
                <h4 className="font-mono-code text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  Outcome
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]">{activeProject.details.outcome}</p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {activeProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs text-[var(--ink-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-4 sm:px-6">
              {activeProject.repoUrl !== "[TODO]" ? (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90"
                >
                  <span>Open GitHub Repository</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-mono-code text-xs text-[var(--ink-muted)]">Repository link: [TODO]</span>
              )}
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="inline-flex min-h-11 items-center rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
