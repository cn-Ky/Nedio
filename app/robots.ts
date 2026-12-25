import { site } from "@/lib/site";
export default function robots() { return { rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }, sitemap: `${site}/sitemap.xml` }; }
