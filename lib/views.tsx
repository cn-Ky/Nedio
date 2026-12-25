"use client";
import { useState } from "react";
import { sb, login, useSession, useRows } from "./radio";
const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const when = (s: string) => new Date(s).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
const wrap = "mx-auto max-w-xl px-5 py-6", h = "mb-3 mt-6 text-2xl font-extrabold", li = "border-b line py-2";

export function Program() {
  const shows = useRows("shows", q => q.order("day").order("start_time"));
  const djs = useRows("djs", q => q.order("name"));
  return <main className={wrap}>
    <h1 className={h}>Program akışı</h1>
    {!shows.length && <p>Henüz program eklenmedi.</p>}
    <ul>{shows.map(s => <li key={s.id} className={li}><b>{days[s.day - 1]} {s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)}</b> {s.title} {djs.find(d => d.id === s.dj_id)?.name}</li>)}</ul>
    <h2 className={h}>DJ’ler</h2>
    {!djs.length && <p>Henüz DJ profili yok.</p>}
    <ul>{djs.map(d => <li key={d.id} className={`${li} flex gap-3`}>{d.photo_url && <img src={d.photo_url} alt="" className="size-14 rounded-full object-cover" />}<div><b>{d.name}</b><p>{d.bio}</p></div></li>)}</ul>
  </main>;
}
export function Request() {
  const s = useSession();
  const [msg, setMsg] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const { error } = await sb.from("messages").insert({ kind: f.get("kind"), body: f.get("body"), name: s!.user.user_metadata.full_name ?? "Dinleyici" });
    setMsg(error ? "Gönderilemedi, tekrar deneyin." : "Gönderildi."); if (!error) form.reset();
  }
  return <main className={wrap}>
    <h1 className={h}>İstek ve mesaj</h1>
    {!s ? <button className="btn hot" onClick={login}>Google ile giriş yap</button> : <form onSubmit={send} className="grid gap-3">
      <select name="kind" aria-label="Tür" className="field"><option value="istek">Şarkı isteği</option><option value="mesaj">Mesaj</option></select>
      <textarea name="body" aria-label="Mesajınız" required maxLength={500} rows={4} className="field" />
      <button className="btn hot">Gönder</button><p role="status">{msg}</p>
    </form>}
  </main>;
}
export function History() {
  const s = useSession();
  const plays = useRows("plays", q => q.order("id", { ascending: false }).limit(50));
  const mine = useRows("listens", q => q.order("started_at", { ascending: false }).limit(20), 0, s?.user.id);
  return <main className={wrap}>
    <h1 className={h}>Çalınan şarkılar</h1>
    {!plays.length && <p>Henüz şarkı çalınmadı.</p>}
    <ul>{plays.map(p => <li key={p.id} className={li}><b>{p.title}</b> {p.artist} <small>{when(p.created_at)}</small></li>)}</ul>
    {s && <><h2 className={h}>Dinleme geçmişim</h2><ul>{mine.map(l => <li key={l.id} className={li}>{when(l.started_at)}, {Math.round((+new Date(l.last_seen) - +new Date(l.started_at)) / 60000)} dk</li>)}</ul></>}
  </main>;
}
