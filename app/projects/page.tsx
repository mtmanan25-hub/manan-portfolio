import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type Project = {
  id: number;
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  technologies: string[] | null;
  live_url: string | null;
  github_url: string | null;
  github_repo: string | null;
  github_stars: number;
  github_forks: number;
  github_language: string | null;
  featured: boolean;
};

export default async function ProjectsPage() {
  await connection();

  const supabase = await createClient();

  const [{ data: projects, error }, { data: settings }] = await Promise.all([supabase
    .from("projects")
    .select(
      "id, title, slug, description, image_url, technologies, live_url, github_url, github_repo, github_stars, github_forks, github_language, featured",
    )
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false }), supabase.from("site_settings").select("content").limit(1).maybeSingle()]);
  const content = (settings?.content || {}) as Record<string, unknown>;
  const homeContent = (content.home || {}) as Record<string, unknown>;
  const projectContent = (homeContent.projects || {}) as Record<string, unknown>;
  const pageTitle = typeof projectContent.title === "string" && projectContent.title.trim() ? projectContent.title : "Projects";
  const pageDescription = typeof projectContent.text === "string" && projectContent.text.trim() ? projectContent.text : "A collection of things I've built, experimented with, and learned from.";

  return (
    <main className="min-h-screen px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          ← Back home
        </Link>

        <div className="mt-12 max-w-3xl">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
            Selected work
          </p>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
            {pageTitle}
          </h1>

          <p className="mt-6 text-lg leading-8 text-[var(--muted)]">
            {pageDescription}
          </p>
        </div>

        {error ? (
          <div className="mt-16 border border-red-500/30 p-6 text-red-300">
            Could not load projects.
          </div>
        ) : !projects || projects.length === 0 ? (
          <div className="mt-16 border border-[var(--border)] p-10">
            <h2 className="text-xl font-semibold">
              No published projects yet.
            </h2>

            <p className="mt-2 text-[var(--muted)]">
              Check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-16 grid gap-8 md:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]"
              >
                {project.image_url && (
                  <Link href={`/projects/${project.slug}`}>
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={project.image_url}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                )}

                <div className="p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-2xl font-semibold">
                      {project.title}
                    </h2>

                    {project.featured && (
                      <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-4 leading-7 text-[var(--muted)]">
                    {project.description}
                  </p>

                  {project.technologies &&
                    project.technologies.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2">
                        {project.technologies.map((tech: string) => (
                          <span
                            key={tech}
                            className="border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--muted)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                  {project.github_repo && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
                      <span>
                        ★ {project.github_stars ?? 0}
                      </span>

                      <span>
                        ⑂ {project.github_forks ?? 0}
                      </span>

                      {project.github_language && (
                        <span>{project.github_language}</span>
                      )}
                    </div>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-sm font-medium text-[var(--accent)]"
                    >
                      View project →
                    </Link>

                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                      >
                        GitHub ↗
                      </a>
                    )}

                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}