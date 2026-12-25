"use client";
import { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, Track } from "livekit-client";
import { FontAwesomeIcon as I } from "@fortawesome/react-fontawesome";
import { faPlay, faStop, faHand, faVolumeHigh, faMicrophone } from "@fortawesome/free-solid-svg-icons";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { api, login, useSession } from "@/lib/radio";
import { Visual } from "@/lib/ui";

export default function Home() {
  const session = useSession();
  const room = useRef<Room | null>(null);
  const els = useRef(new Set<HTMLMediaElement>());
  const [state, setState] = useState("Kapalı");
  const [on, setOn] = useState(false);
  const [vol, setVol] = useState(0.8);
  const [count, setCount] = useState(0);
  const [guest, setGuest] = useState(false);

  async function join() {
    try {
      setState("Bağlanıyor");
      const { token } = await api<{ token: string }>("/api/token", session!);
      const r = new Room(); room.current = r;
      const people = () => setCount([...r.remoteParticipants.values()].filter(p => p.metadata !== "admin").length + 1);
      r.on(RoomEvent.TrackSubscribed, t => { if (t.kind === Track.Kind.Audio) { const el = t.attach(); el.volume = vol; els.current.add(el); document.body.append(el); setOn(true); } })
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
  useEffect(() => () => { room.current?.disconnect(); }, []);
  const connected = state === "Bağlı";
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-7 px-5 py-10 text-center">
      <h1 className="flex items-center gap-3 text-5xl font-extrabold"><img src="/logo.svg" alt="" className="size-12" />Nedio</h1>
      <p role="status" className={on ? "text-[#ff5a36]" : "opacity-70"}>{on ? "Yayında" : connected ? "Yayın bekleniyor" : state}{connected && `, ${count} dinleyici`}</p>
      <Visual on={on} />
      {!session ? <button className="btn hot" onClick={login}><I icon={faGoogle} />Google ile giriş yap</button>
        : connected ? <div className="flex flex-wrap justify-center gap-3">
          <button className="btn hot" onClick={() => room.current?.disconnect()}><I icon={faStop} />Durdur</button>
          <button className="btn" onClick={() => room.current?.localParticipant.publishData(new TextEncoder().encode("hand"), { reliable: true })}><I icon={faHand} />Konuk olmak istiyorum</button>
        </div> : <button className="btn hot" onClick={join}><I icon={faPlay} />Yayını dinle</button>}
      {guest && <p><I icon={faMicrophone} /> Yayındasınız, konuşabilirsiniz.</p>}
      <label className="flex w-full max-w-xs items-center gap-3"><I icon={faVolumeHigh} />
        <input aria-label="Ses seviyesi" className="w-full accent-[#e0b04a]" type="range" min={0} max={1} step={0.05} value={vol}
          onChange={e => { const v = +e.target.value; setVol(v); els.current.forEach(el => (el.volume = v)); }} /></label>
    </main>
  );
}
