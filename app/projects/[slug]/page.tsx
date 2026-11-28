import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type Project = {
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  technologies: string[] | null;
  live_url: string | null;
  github_url: string | null;
  github_repo: string | null;
  github_stars: number | null;
  github_forks: number | null;
  github_language: string | null;
};

async function getProject(slug: string): Promise<Project | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      "title,slug,description,image_url,technologies,live_url,github_url,github_repo,github_stars,github_forks,github_language"
    )
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error("Error fetching project:", error);
    return null;
  }

  return data as Project | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project not found",
    };
  }

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      images: project.image_url ? [project.image_url] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <main className="min-h-screen px-6 py-16 sm:py-24">
      <article className="mx-auto max-w-4xl">
        <Link
          href="/projects"
          className="text-sm text-[var(--muted)] hover:text-[var(--accent)]"
        >
          ← All projects
        </Link>

        <p className="mt-12 font-mono text-xs uppercase tracking-[.2em] text-[var(--accent)]">
          Project
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
          {project.title}
        </h1>

        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
          {project.description}
        </p>

        {project.image_url && (
          <img
            src={project.image_url}
            alt={`${project.title} project preview`}
            className="mt-10 aspect-video w-full border border-[var(--border)] object-cover"
          />
        )}

        {project.technologies?.length ? (
          <div className="mt-8 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="border border-[var(--border)] px-3 py-1.5 text-xs"
              >
                {tech}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3">
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
              className="bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)]"
            >
              Visit project ↗
            </a>
          )}

          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="border border-[var(--border)] px-5 py-3 text-sm"
            >
              View source ↗
            </a>
          )}
        </div>
      </article>
    </main>
  );
}