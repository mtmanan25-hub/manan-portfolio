import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  await connection();

  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Supabase server configuration is missing." },
        { status: 500 },
      );
    }

    const supabase = createSupabaseClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("id, github_repo")
      .not("github_repo", "is", null);

    if (projectsError) {
      return NextResponse.json(
        { error: projectsError.message },
        { status: 500 },
      );
    }

    if (!projects || projects.length === 0) {
      return NextResponse.json({
        success: true,
        updated: 0,
        failed: 0,
        message: "No projects with GitHub repositories found.",
      });
    }

    let updated = 0;
    let failed = 0;

    for (const project of projects) {
      if (!project.github_repo) {
        continue;
      }

      const parts = project.github_repo.trim().split("/");

      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        failed++;
        continue;
      }

      const [owner, repo] = parts;

      try {
        const response = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
          {
            headers: {
              Accept: "application/vnd.github+json",
              "X-GitHub-Api-Version": "2022-11-28",
            },
            cache: "no-store",
          },
        );

        if (!response.ok) {
          failed++;
          continue;
        }

        const data = await response.json();

        const { error: updateError } = await supabase
          .from("projects")
          .update({
            github_url: data.html_url ?? null,
            github_stars: data.stargazers_count ?? 0,
            github_forks: data.forks_count ?? 0,
            github_language: data.language ?? null,
            github_updated_at: data.updated_at ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", project.id);

        if (updateError) {
          console.error(
            `Failed to update project ${project.id}:`,
            updateError,
          );
          failed++;
          continue;
        }

        updated++;
      } catch (error) {
        console.error(
          `GitHub sync failed for project ${project.id}:`,
          error,
        );
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      total: projects.length,
      updated,
      failed,
    });
  } catch (error) {
    console.error("GitHub sync error:", error);

    return NextResponse.json(
      { error: "GitHub sync failed." },
      { status: 500 },
    );
  }
}