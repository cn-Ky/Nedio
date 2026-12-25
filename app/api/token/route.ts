import { AccessToken } from "livekit-server-sdk";
import { auth } from "@/lib/server";
export async function POST(req: Request) {
  const a = await auth(req);
  if (!a) return Response.json({ error: "Giriş yapın" }, { status: 401 });
  const t = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
    identity: a.user.id, name: a.user.user_metadata.full_name ?? "Dinleyici", metadata: a.admin ? "admin" : "",
  });
  t.addGrant({ room: "radyo", roomJoin: true, canSubscribe: true, canPublish: a.admin, canPublishData: true });
  return Response.json({ token: await t.toJwt(), admin: a.admin });
}
