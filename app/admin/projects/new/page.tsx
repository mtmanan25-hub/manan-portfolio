"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProjectImageUpload from "@/components/project-image-upload";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function NewProjectPage() {
  const router = useRouter();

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

  const [loading, setLoading] = useState(false);
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [error, setError] = useState("");

  function handleTitleChange(value: string) {
    setTitle(value);

    if (!slug || slug === createSlug(title)) {
      setSlug(createSlug(value));
    }
  }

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

      setGithubUrl(data.htmlUrl || "");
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const supabase = createClient();

    const cleanSlug = createSlug(slug || title);

    const { error } = await supabase.from("projects").insert({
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
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/admin/projects");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#181916] px-4 py-3 text-white outline-none focus:border-[#c5f467]";

  return (
    <main className="min-h-screen bg-[#10110f] px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/projects"
          className="text-sm text-[#c5f467] hover:underline"
        >
          ← Back to projects
        </Link>

        <p className="mt-8 text-sm text-[#c5f467]">
          MANAN / ADMIN
        </p>

        <h1 className="mt-2 text-4xl font-bold">
          Add project
        </h1>

        <p className="mt-2 text-white/50">
          Add a project to your portfolio.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          {/* TITLE */}
          <div>
            <label className="mb-2 block text-sm">
              Project title *
            </label>

            <input
              className={inputClass}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="My awesome project"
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
              placeholder="my-awesome-project"
              required
            />

            <p className="mt-2 text-xs text-white/40">
              Your project will appear at /projects/
              {slug || "your-slug"}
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
              placeholder="A short description shown on project cards..."
              rows={4}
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
              placeholder="Explain the project, what you built, the problem it solves, challenges, and what you learned..."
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
                onChange={(e) =>
                  setGithubRepo(e.target.value)
                }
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
              Enter username/project and sync the repository.
            </p>

            {(githubStars > 0 ||
              githubForks > 0 ||
              githubLanguage) && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/50">
                <span>
                  ★ {githubStars} stars
                </span>

                <span>
                  ⑂ {githubForks} forks
                </span>

                {githubLanguage && (
                  <span>
                    {githubLanguage}
                  </span>
                )}
              </div>
            )}

            {githubUpdatedAt && (
              <p className="mt-2 text-xs text-white/30">
                Last GitHub update:{" "}
                {new Date(
                  githubUpdatedAt,
                ).toLocaleString()}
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
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value)
              }
              min="0"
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
                onChange={(e) =>
                  setFeatured(e.target.checked)
                }
                className="accent-[#c5f467]"
              />

              Feature this project
            </label>

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) =>
                  setPublished(e.target.checked)
                }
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
            disabled={loading}
            className="w-full rounded-lg bg-[#c5f467] px-5 py-3 font-semibold text-black transition-colors hover:bg-[#d5ff7a] disabled:opacity-50"
          >
            {loading
              ? "Saving project..."
              : "Save project"}
          </button>
        </form>
      </div>
    </main>
  );
}