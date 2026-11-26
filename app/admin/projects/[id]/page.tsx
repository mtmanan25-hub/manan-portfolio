"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProjectImageUpload from "@/components/project-image-upload";

type Project = {
  id: string;
  title: string;
  slug: string | null;
  description: string;
  full_description: string | null;
  image_url: string | null;
  technologies: string[] | null;
  live_url: string | null;
  github_url: string | null;
  github_repo: string | null;
  github_stars: number;
  github_forks: number;
  github_language: string | null;
  github_updated_at: string | null;
  sort_order: number;
  featured: boolean;
  published: boolean;
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function EditProjectForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [githubStars, setGithubStars] = useState(0);
  const [githubForks, setGithubForks] = useState(0);
  const [githubLanguage, setGithubLanguage] = useState("");
  const [githubUpdatedAt, setGithubUpdatedAt] = useState<string | null>(
    null,
  );
  const [sortOrder, setSortOrder] = useState("0");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProject() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setProject(data);

      setTitle(data.title);
      setSlug(data.slug || createSlug(data.title));
      setDescription(data.description);
      setFullDescription(data.full_description || "");
      setImageUrl(data.image_url || "");
      setTechnologies(data.technologies?.join(", ") || "");
      setLiveUrl(data.live_url || "");
      setGithubUrl(data.github_url || "");
      setGithubRepo(data.github_repo || "");

      setGithubStars(data.github_stars ?? 0);
      setGithubForks(data.github_forks ?? 0);
      setGithubLanguage(data.github_language || "");
      setGithubUpdatedAt(data.github_updated_at || null);

      setSortOrder(String(data.sort_order ?? 0));
      setFeatured(data.featured);
      setPublished(data.published);

      setLoading(false);
    }

    loadProject();
  }, [id]);

  async function syncGithub() {
    if (!githubRepo.trim()) {
      setError("Enter a GitHub repository first.");
      return;
    }

    setSyncingGithub(true);
    setError("");

    try {
      const response = await fetch(
        `/api/github/repo?repo=${encodeURIComponent(githubRepo.trim())}`,
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not sync GitHub.");
        return;
      }

      setGithubUrl(data.htmlUrl || githubUrl);
      setGithubStars(data.stars ?? 0);
      setGithubForks(data.forks ?? 0);
      setGithubLanguage(data.language || "");
      setGithubUpdatedAt(data.updatedAt || null);
    } catch {
      setError("Could not connect to GitHub.");
    } finally {
      setSyncingGithub(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");

    const supabase = createClient();

    const cleanSlug = createSlug(slug || title);

    const { error } = await supabase
      .from("projects")
      .update({
        title: title.trim(),
        slug: cleanSlug,
        description: description.trim(),
        full_description: fullDescription.trim() || null,
        image_url: imageUrl || null,
        technologies: technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        live_url: liveUrl || null,
        github_url: githubUrl || null,
        github_repo: githubRepo.trim() || null,
        github_stars: githubStars,
        github_forks: githubForks,
        github_language: githubLanguage || null,
        github_updated_at: githubUpdatedAt,
        sort_order: Number(sortOrder) || 0,
        featured,
        published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/admin/projects");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#181916] px-4 py-3 text-white outline-none focus:border-[#c5f467]";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#10110f] p-10 text-white">
        Loading project...
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-[#10110f] p-10 text-white">
        Project not found. {error}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#10110f] px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/projects"
          className="text-sm text-[#c5f467] hover:underline"
        >
          ← Back to projects
        </Link>

        <p className="mt-8 text-sm text-[#c5f467]">MANAN / ADMIN</p>

        <h1 className="mt-2 text-4xl font-bold">Edit project</h1>

        <p className="mt-2 text-white/50">
          Update your project details.
        </p>

        <form onSubmit={handleUpdate} className="mt-10 space-y-6">
          {/* TITLE */}
          <div>
            <label className="mb-2 block text-sm">
              Project title *
            </label>

            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* SLUG */}
          <div>
            <label className="mb-2 block text-sm">
              URL slug *
            </label>

            <input
              className={inputClass}
              value={slug}
              onChange={(e) => setSlug(createSlug(e.target.value))}
              required
            />

            <p className="mt-2 text-xs text-white/40">
              /projects/{slug || "your-slug"}
            </p>
          </div>

          {/* SHORT DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm">
              Short description *
            </label>

            <textarea
              className={inputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              required
            />
          </div>

          {/* FULL DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm">
              Full project description
            </label>

            <textarea
              className={inputClass}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Explain the project, what you built, challenges, and what you learned..."
              rows={10}
            />
          </div>

          {/* IMAGE */}
          <ProjectImageUpload
            currentImage={imageUrl}
            onUpload={(url) => setImageUrl(url)}
          />

          {/* TECHNOLOGIES */}
          <div>
            <label className="mb-2 block text-sm">
              Technologies
            </label>

            <input
              className={inputClass}
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              placeholder="Next.js, TypeScript, Supabase"
            />

            <p className="mt-2 text-xs text-white/40">
              Separate technologies with commas.
            </p>
          </div>

          {/* LIVE URL */}
          <div>
            <label className="mb-2 block text-sm">
              Live website URL
            </label>

            <input
              className={inputClass}
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          {/* GITHUB URL */}
          <div>
            <label className="mb-2 block text-sm">
              GitHub URL
            </label>

            <input
              className={inputClass}
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/project"
            />
          </div>

          {/* GITHUB REPOSITORY */}
          <div>
            <label className="mb-2 block text-sm">
              GitHub repository
            </label>

            <div className="flex gap-3">
              <input
                className={inputClass}
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="username/project"
              />

              <button
                type="button"
                onClick={syncGithub}
                disabled={syncingGithub}
                className="shrink-0 border border-[#c5f467] px-4 py-3 text-sm font-medium text-[#c5f467] transition-colors hover:bg-[#c5f467] hover:text-black disabled:opacity-50"
              >
                {syncingGithub ? "Syncing..." : "Sync GitHub"}
              </button>
            </div>

            <p className="mt-2 text-xs text-white/40">
              Sync stars, forks, language, and repository information from
              GitHub.
            </p>

            {(githubStars > 0 ||
              githubForks > 0 ||
              githubLanguage) && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/50">
                <span>★ {githubStars} stars</span>
                <span>⑂ {githubForks} forks</span>

                {githubLanguage && (
                  <span>{githubLanguage}</span>
                )}
              </div>
            )}

            {githubUpdatedAt && (
              <p className="mt-2 text-xs text-white/30">
                Last GitHub update:{" "}
                {new Date(githubUpdatedAt).toLocaleString()}
              </p>
            )}
          </div>

          {/* SORT ORDER */}
          <div>
            <label className="mb-2 block text-sm">
              Sort order
            </label>

            <input
              className={inputClass}
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />

            <p className="mt-2 text-xs text-white/40">
              Lower numbers appear first.
            </p>
          </div>

          {/* OPTIONS */}
          <div className="space-y-4">
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#c5f467]"
              />

              Feature this project
            </label>

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="accent-[#c5f467]"
              />

              Publish this project on my portfolio
            </label>
          </div>

          {/* ERROR */}
          {error && (
            <div className="rounded-lg border border-red-500/30 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* SAVE */}
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-[#c5f467] px-5 py-3 font-semibold text-black transition-colors hover:bg-[#d5ff7a] disabled:opacity-50"
          >
            {saving ? "Saving changes..." : "Save changes"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function EditProjectPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#10110f] p-10 text-white">
          Loading editor...
        </main>
      }
    >
      <EditProjectForm />
    </Suspense>
  );
}