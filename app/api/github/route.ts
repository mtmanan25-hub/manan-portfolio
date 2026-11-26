import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const repo = searchParams.get("repo");

        if (!repo) {
            return NextResponse.json(
                { error: "Repository is required." },
                { status: 400 },
            );
        }

        const parts = repo.trim().split("/");

        if (parts.length !== 2 || !parts[0] || !parts[1]) {
            return NextResponse.json(
                { error: "Use the format username/repository." },
                { status: 400 },
            );
        }

        const [owner, name] = parts;

        const response = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
            {
                headers: {
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
                next: {
                    revalidate: 300,
                },
            },
        );

        if (!response.ok) {
            if (response.status === 404) {
                return NextResponse.json(
                    { error: "GitHub repository not found." },
                    { status: 404 },
                );
            }

            return NextResponse.json(
                { error: "GitHub API request failed." },
                { status: response.status },
            );
        }

        const data = await response.json();

        return NextResponse.json({
            name: data.name,
            fullName: data.full_name,
            htmlUrl: data.html_url,
            stars: data.stargazers_count,
            forks: data.forks_count,
            language: data.language,
            updatedAt: data.updated_at,
            description: data.description,
        });
    } catch (error) {
        console.error("GitHub repository error:", error);

        return NextResponse.json(
            { error: "Unable to fetch GitHub repository." },
            { status: 500 },
        );
    }
}