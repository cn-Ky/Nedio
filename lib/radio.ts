import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
export const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export const login = () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.href } });
export function useSession() {
  const [s, set] = useState<Session | null>(null);
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => set(data.session));
    const { data } = sb.auth.onAuthStateChange((_, v) => set(v));
    return () => data.subscription.unsubscribe();
  }, []);
  return s;
}
export async function api<T>(path: string, session: Session, body?: object): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  if (!r.ok) throw new Error((await r.json()).error);
  return r.json();
}
