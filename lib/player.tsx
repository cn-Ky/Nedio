"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Room, RoomEvent, Track } from "livekit-client";
import { api, sb, login, useSession, useRows } from "./radio";

function usePlayerState() {
  const session = useSession();
  const room = useRef<Room | null>(null);
  const els = useRef(new Set<HTMLMediaElement>());
  const volume = useRef(0.8);
  const [state, setState] = useState("Kapalı");
  const [on, setOn] = useState(false);
  const [vol, setV] = useState(0.8);
  const [count, setCount] = useState(0);
  const [guest, setGuest] = useState(false);
  const now = useRows("plays", q => q.order("id", { ascending: false }).limit(1), 15000)[0];
  const setVol = (v: number) => { volume.current = v; setV(v); els.current.forEach(el => (el.volume = v)); };
  const stop = () => { room.current?.disconnect(); };
  async function join() {
    try {
      stop(); setState("Bağlanıyor");
      const { token } = await api<{ token: string }>("/api/token", session!);
      const r = new Room(); room.current = r;
      const people = () => setCount([...r.remoteParticipants.values()].filter(p => p.metadata !== "admin").length + 1);
      r.on(RoomEvent.TrackSubscribed, t => { if (t.kind === Track.Kind.Audio) { const el = t.attach(); el.volume = volume.current; els.current.add(el); document.body.append(el); setOn(true); } })
        .on(RoomEvent.TrackUnsubscribed, t => { t.detach().forEach(el => { els.current.delete(el); el.remove(); }); setOn(els.current.size > 0); })
        .on(RoomEvent.ParticipantConnected, people).on(RoomEvent.ParticipantDisconnected, people)
        .on(RoomEvent.Reconnecting, () => setState("Yeniden bağlanıyor")).on(RoomEvent.Reconnected, () => setState("Bağlı"))
        .on(RoomEvent.Disconnected, () => { setState("Kapalı"); setOn(false); setGuest(false); })
        .on(RoomEvent.ParticipantPermissionsChanged, async (_, p) => {
          if (p !== r.localParticipant) return;
          const can = !!r.localParticipant.permissions?.canPublish;
          try { await r.localParticipant.setMicrophoneEnabled(can); setGuest(can); }
          catch { setState("Mikrofon izni verilmedi"); }
        });
      await r.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token);
      await r.startAudio(); people(); setState("Bağlı");
    } catch (e) { setState((e as Error).message); }
  }
  // Dinleme geçmişi: yalnızca ses gelirken 30 sn'de bir güncellenir
  useEffect(() => {
    if (!on) return;
    const id = crypto.randomUUID();
    const made = sb.from("listens").insert({ id }).then();
    const beat = () => made.then(() => sb.from("listens").update({ last_seen: new Date().toISOString() }).eq("id", id).then());
    const t = setInterval(beat, 30000);
    return () => { clearInterval(t); beat(); };
  }, [on]);
  const studio = usePathname() === "/studio";
  useEffect(() => { if (studio) stop(); }, [studio]);
  const hand = () => room.current?.localParticipant.publishData(new TextEncoder().encode("hand"), { reliable: true });
  return { session, state, on, vol, setVol, count, guest, now, join, stop, hand, login };
}
const Ctx = createContext<ReturnType<typeof usePlayerState>>(null!);
export const usePlayer = () => useContext(Ctx);

export function Shell({ children }: { children: React.ReactNode }) {
  const p = usePlayerState(), path = usePathname();
  const theme = () => { const d = document.documentElement, t = d.dataset.theme === "light" ? "dark" : "light"; d.dataset.theme = t; try { localStorage.theme = t; } catch {} };
  return <Ctx.Provider value={p}>
    {path !== "/studio" && <nav className="mx-auto flex max-w-xl flex-wrap justify-center gap-4 p-4">
      {[["/", "Radyo"], ["/program", "Program"], ["/istek", "İstek"], ["/gecmis", "Geçmiş"]].map(([h, n]) => <Link key={h} href={h} className={path === h ? "font-extrabold underline" : ""}>{n}</Link>)}
      <button onClick={theme} className="cursor-pointer">Tema</button>
    </nav>}
    <div className="pb-28">{children}</div>
    {p.state === "Bağlı" && path !== "/" && <div className="bar">
      <span className="truncate">{p.on ? (p.now ? `${p.now.artist ?? ""} ${p.now.title}` : "Yayında") : "Yayın bekleniyor"}</span>
      <input aria-label="Ses seviyesi" type="range" min={0} max={1} step={0.05} value={p.vol} onChange={e => p.setVol(+e.target.value)} />
      <button className="btn hot" onClick={p.stop}>Durdur</button>
    </div>}
  </Ctx.Provider>;
}
