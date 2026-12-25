import { createClient } from "@supabase/supabase-js";
export async function auth(req: Request) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data } = await sb.auth.getUser(req.headers.get("authorization")?.slice(7) ?? "");
  const u = data.user;
  if (!u) return null;
  const admins = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map(x => x.trim());
  return { user: u, admin: admins.includes((u.email ?? "").toLowerCase()) };
}
