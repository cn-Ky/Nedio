"use client";
import { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, Track, AudioPresets, type RemoteParticipant } from "livekit-client";
import { FontAwesomeIcon as I } from "@fortawesome/react-fontawesome";
import { faTowerBroadcast, faMicrophone, faHandsClapping, faBullhorn, faBell, faDrum, faHand, faUserPlus, faUserMinus, faMusic } from "@fortawesome/free-solid-svg-icons";
import { api, login, useSession } from "@/lib/radio";
import { Visual } from "@/lib/ui";

type Mix = { ctx: AudioContext; out: MediaStreamAudioDestinationNode; music: GainNode; mic: GainNode; stream: MediaStream };

export default function Studio() {
  const session = useSession();
  const room = useRef<Room | null>(null);
  const mix = useRef<Mix | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [live, setLive] = useState(false);
  const [talk, setTalk] = useState(false);
  const [err, setErr] = useState("");
  const [list, setList] = useState<RemoteParticipant[]>([]);
  const [hands, setHands] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  async function start() {
    try {
      const { token, admin } = await api<{ token: string; admin: boolean }>("/api/token", session!);
      if (!admin) return setErr("Bu hesabın yönetici yetkisi yok.");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const ctx = new AudioContext(), out = ctx.createMediaStreamDestination();
      const music = ctx.createGain(), mic = ctx.createGain(); mic.gain.value = 0;
      ctx.createMediaElementSource(player.current!).connect(music);
      music.connect(out); music.connect(ctx.destination);
      ctx.createMediaStreamSource(stream).connect(mic).connect(out);
      mix.current = { ctx, out, music, mic, stream };
      const r = new Room(); room.current = r;
      const sync = () => setList([...r.remoteParticipants.values()]);
      r.on(RoomEvent.ParticipantConnected, sync).on(RoomEvent.ParticipantDisconnected, p => { sync(); setHands(h => h.filter(x => x !== p.identity)); })
        .on(RoomEvent.ParticipantPermissionsChanged, sync)
        .on(RoomEvent.TrackSubscribed, t => { if (t.kind === Track.Kind.Audio) document.body.append(t.attach()); })
        .on(RoomEvent.TrackUnsubscribed, t => t.detach().forEach(el => el.remove()))
        .on(RoomEvent.DataReceived, (_, p) => p && setHands(h => [...new Set([...h, p.identity])]))
        .on(RoomEvent.Disconnected, () => setLive(false));
      await r.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token);
      await r.localParticipant.publishTrack(out.stream.getAudioTracks()[0], { source: Track.Source.Microphone, dtx: false, red: false, audioPreset: AudioPresets.musicHighQualityStereo });
      sync(); setLive(true); setErr("");
    } catch (e) { setErr((e as Error).message); }
  }
  function stop() {
    room.current?.disconnect(); player.current?.pause();
    mix.current?.stream.getTracks().forEach(t => t.stop());
    setLive(false); setTalk(false); setList([]); setHands([]);
    location.reload();
  }
  useEffect(() => () => { room.current?.disconnect(); }, []);
  function toggleTalk() {
    const m = mix.current!, t = m.ctx.currentTime;
    m.mic.gain.setTargetAtTime(talk ? 0 : 1, t, 0.05);
    m.music.gain.setTargetAtTime(talk ? 1 : 0.2, t, 0.2);
    setTalk(!talk);
  }
  function tone(type: OscillatorType, freqs: number[], start: number, len: number) {
    const { ctx, out } = mix.current!;
    for (const f of freqs) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); g.connect(out); g.connect(ctx.destination); o.start(t); o.stop(t + len);
    }
  }
  function applause() {
    const { ctx, out } = mix.current!;
    const b = ctx.createBuffer(1, ctx.sampleRate * 2.5, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() > 0.97 ? 0.8 : 0.08) * Math.sin(Math.PI * i / d.length);
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.connect(ctx.destination); s.start();
  }
  const fx = [
    ["Alkış", faHandsClapping, applause],
    ["Korna", faBullhorn, () => { tone("sawtooth", [466, 587], 0, 0.25); tone("sawtooth", [466, 587], 0.3, 0.9); }],
    ["Zil", faBell, () => tone("sine", [880, 1320], 0, 1.5)],
    ["Davul", faDrum, () => [0, 0.2, 0.4].forEach(s => tone("triangle", [90], s, 0.18))],
  ] as const;
  async function setGuest(identity: string, on: boolean) {
    try { await api("/api/guest", session!, { identity, on }); setHands(h => h.filter(x => x !== identity)); }
    catch (e) { setErr((e as Error).message); }
  }
  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-5 py-10 md:grid-cols-[1.4fr_1fr]">
      <section className="flex flex-col items-center gap-6">
        <h1 className="flex items-center gap-3 text-4xl font-extrabold"><img src="/logo.svg" alt="" className="size-10" />Nedio stüdyo</h1>
        <p role="alert" className="text-[#ff5a36]">{err}</p>
        <Visual on={live} />
        {!session ? <button className="btn hot" onClick={login}>Google ile giriş yap</button>
          : <button className="btn hot" onClick={live ? stop : start}><I icon={faTowerBroadcast} />{live ? "Yayını bitir" : "Yayını başlat"}</button>}
        <div className="flex flex-wrap justify-center gap-3">
          <button disabled={!live} aria-pressed={talk} className={`btn disabled:opacity-40 ${talk ? "hot" : ""}`} onClick={toggleTalk}><I icon={faMicrophone} />{talk ? "Konuşmayı bitir" : "Konuş"}</button>
          {fx.map(([n, icon, run]) => <button key={n} disabled={!live} className="btn disabled:opacity-40" onClick={run}><I icon={icon} />{n}</button>)}
        </div>
        <label className="btn"><I icon={faMusic} />Müzik ekle<input hidden type="file" accept="audio/*" multiple onChange={e => setFiles([...files, ...Array.from(e.target.files ?? [])])} /></label>
        <ul className="w-full">{files.map((f, i) => <li key={i}><button className="w-full border-b border-white/10 py-2 text-left hover:text-[#e0b04a]"
          onClick={() => { const p = player.current!; p.src = URL.createObjectURL(f); p.play(); }}>{f.name}</button></li>)}</ul>
        <audio ref={player} controls className="w-full" />
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-extrabold">Dinleyenler: {list.length}</h2>
        {!list.length && <p className="opacity-70">Henüz kimse bağlanmadı.</p>}
        <ul>{list.map(p => { const g = !!p.permissions?.canPublish; return (
          <li key={p.identity} className="flex items-center justify-between gap-2 border-b border-white/10 py-2">
            <span>{p.name} {hands.includes(p.identity) && <I className="animate-bounce text-[#e0b04a]" icon={faHand} title="Konuk olmak istiyor" />}</span>
            <button className={`btn ${g ? "hot" : ""}`} onClick={() => setGuest(p.identity, !g)}><I icon={g ? faUserMinus : faUserPlus} />{g ? "Yayından al" : "Konuk al"}</button>
          </li>); })}</ul>
      </section>
    </main>
  );
}
