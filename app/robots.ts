import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://manankhatri.xyz";
  return { rules: [{ userAgent: "*", allow: ["/", "/about", "/projects"], disallow: ["/admin", "/api", "/auth", "/protected"] }], sitemap: `${base}/sitemap.xml` };
}
