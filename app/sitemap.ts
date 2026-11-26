import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://manankhatri.xyz";
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("slug, updated_at").eq("published", true);
  const fixed: MetadataRoute.Sitemap = ["", "/about", "/projects"].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "weekly" as const : "monthly" as const, priority: path === "" ? 1 : 0.7 }));
  const projectUrls: MetadataRoute.Sitemap = (data || []).filter((project) => !!project.slug).map((project) => ({ url: `${base}/projects/${project.slug}`, lastModified: project.updated_at ? new Date(project.updated_at) : new Date(), changeFrequency: "monthly" as const, priority: 0.6 }));
  return [...fixed, ...projectUrls];
}
