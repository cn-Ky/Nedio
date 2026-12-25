import { createClient } from "@supabase/supabase-js";
import { auth } from "@/lib/server";
export async function POST(req: Request) {
  if (!(await auth(req))?.admin) return Response.json({ error: "Yetkisiz" }, { status: 403 });
  const { op, table, row, id } = await req.json();
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  if (op !== "stats" && !["djs", "shows", "plays", "messages"].includes(table)) return Response.json({ error: "Geçersiz" }, { status: 400 });
  const { data, error } = op === "stats" ? await db.rpc("stats")
    : op === "add" ? await db.from(table).insert(row)
    : op === "del" ? await db.from(table).delete().eq("id", id)
    : await db.from(table).select().order("id", { ascending: false }).limit(50);
  return error ? Response.json({ error: error.message }, { status: 400 }) : Response.json({ data });
}
