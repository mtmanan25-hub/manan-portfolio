import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Project = {
  id: string;
  title: string;
  slug: string | null;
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
  published: boolean;
  sort_order: number;
  created_at: string;
};

async function ProjectsManager() {
  await connection();

  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/30 p-6 text-red-300">
        Failed to load projects: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects && projects.length > 0 ? (
        projects.map((project: Project) => (
          <div
            key={project.id}
            className="border border-white/10 bg-[#181916] p-5 transition-colors hover:border-white/20"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold text-white">
                    {project.title}
                  </h2>

                  {project.featured && (
                    <span className="border border-[#c5f467]/30 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#c5f467]">
                      Featured
                    </span>
                  )}

                  <span
                    className={`border px-2 py-1 text-[10px] font-mono uppercase tracking-wider ${
                      project.published
                        ? "border-green-500/30 text-green-400"
                        : "border-white/10 text-white/40"
                    }`}
                  >
                    {project.published ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-white/50">
                  {project.description}
                </p>

                {project.slug && (
                  <p className="mt-3 font-mono text-xs text-white/30">
                    /projects/{project.slug}
                  </p>
                )}

                {project.technologies &&
                  project.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="border border-white/10 px-2.5 py-1 text-xs text-white/50"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                {project.github_repo && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/50">
                      <span className="font-mono text-white/60">
                        GitHub: {project.github_repo}
                      </span>

                      <span>
                        ★ {project.github_stars ?? 0} stars
                      </span>

                      <span>
                        ⑂ {project.github_forks ?? 0} forks
                      </span>

                      {project.github_language && (
                        <span>{project.github_language}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="border border-white/10 px-4 py-2 text-sm text-white/70 transition-colors hover:border-[#c5f467] hover:text-[#c5f467]"
                >
                  Edit
                </Link>

                {project.published && project.slug && (
                  <Link
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    className="border border-white/10 px-4 py-2 text-sm text-white/70 transition-colors hover:border-[#c5f467] hover:text-[#c5f467]"
                  >
                    View
                  </Link>
                )}

                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-white/10 px-4 py-2 text-sm text-white/70 transition-colors hover:border-[#c5f467] hover:text-[#c5f467]"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="border border-white/10 p-10 text-center">
          <h2 className="text-xl font-semibold text-white">
            No projects yet
          </h2>

          <p className="mt-2 text-sm text-white/40">
            Add your first project to get started.
          </p>

          <Link
            href="/admin/projects/new"
            className="mt-6 inline-block bg-[#c5f467] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#d5ff7a]"
          >
            Add project
          </Link>
        </div>
      )}
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <main className="min-h-screen bg-[#10110f] px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-sm text-[#c5f467] hover:underline"
            >
              ← Admin dashboard
            </Link>

            <p className="mt-8 text-sm text-[#c5f467]">
              MANAN / ADMIN
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Projects
            </h1>

            <p className="mt-2 text-white/50">
              Manage your portfolio projects and GitHub data.
            </p>
          </div>

          <Link
            href="/admin/projects/new"
            className="inline-flex items-center justify-center bg-[#c5f467] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#d5ff7a]"
          >
            + Add project
          </Link>
        </div>

        <div className="mt-10">
          <Suspense
            fallback={
              <div className="border border-white/10 p-6 text-white/50">
                Loading projects...
              </div>
            }
          >
            <ProjectsManager />
          </Suspense>
        </div>
      </div>
    </main>
  );
}