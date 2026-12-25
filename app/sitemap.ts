import { site } from "@/lib/site";
export default function sitemap() { return ["", "/program", "/istek", "/gecmis"].map(p => ({ url: site + p })); }
