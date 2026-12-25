import { RoomServiceClient } from "livekit-server-sdk";
import { auth } from "@/lib/server";
export async function POST(req: Request) {
  if (!(await auth(req))?.admin) return Response.json({ error: "Yetkisiz" }, { status: 403 });
  const { identity, on } = await req.json();
  const svc = new RoomServiceClient(process.env.NEXT_PUBLIC_LIVEKIT_URL!.replace("ws", "http"), process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET);
  await svc.updateParticipant("radyo", String(identity), undefined, { canSubscribe: true, canPublishData: true, canPublish: !!on });
  return Response.json({ ok: true });
}
