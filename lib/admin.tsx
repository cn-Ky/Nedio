"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { api } from "./radio";
type Row = Record<string, any>;
export function Admin({ session }: { session: Session }) {
  const [d, set] = useState<{ djs: Row[]; shows: Row[]; messages: Row[]; stats: Row }>();
  const [err, setErr] = useState("");
  const call = async (body: object) => (await api<{ data: any }>("/api/admin", session, body)).data;
  async function load() {
    try {
      const [djs, shows, messages, stats] = await Promise.all([...["djs", "shows", "messages"].map(table => call({ table })), call({ op: "stats" })]);
      set({ djs, shows, messages, stats }); setErr("");
    } catch (e) { setErr((e as Error).message); }
  }
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [session.access_token]);
  async function run(body: object) { try { await call(body); await load(); } catch (e) { setErr((e as Error).message); } }
  const add = (table: string) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    run({ op: "add", table, row: Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== "")) }); e.currentTarget.reset();
  };
  const list = (table: "djs" | "shows" | "messages", text: (r: Row) => string) =>
    <ul>{d?.[table].map(r => <li key={r.id} className="flex justify-between gap-2 border-b line py-2"><span>{text(r)}</span><button onClick={() => run({ op: "del", table, id: r.id })}>Sil</button></li>)}</ul>;
  const input = (name: string, label: string, type = "text", required = true) => <input name={name} type={type} required={required} aria-label={label} placeholder={label} className="field" />;
  return <div className="mx-auto grid max-w-5xl gap-8 px-5 md:grid-cols-2">
    <p role="alert" className="hot-text md:col-span-2">{err}</p>
    <section><h2 className="text-2xl font-extrabold">İstek ve mesajlar</h2>{list("messages", r => `${r.name} (${r.kind}): ${r.body}`)}</section>
    <section><h2 className="text-2xl font-extrabold">İstatistikler</h2>{Object.entries(d?.stats ?? {}).map(([k, v]) => <p key={k}>{k}: <b>{v ?? "yok"}</b></p>)}</section>
    <section><h2 className="text-2xl font-extrabold">DJ profilleri</h2>
      <form onSubmit={add("djs")} className="grid gap-2">{input("name", "Ad")}{input("bio", "Tanıtım", "text", false)}{input("photo_url", "Fotoğraf adresi", "url", false)}<button className="btn">DJ ekle</button></form>
      {list("djs", r => r.name)}</section>
    <section><h2 className="text-2xl font-extrabold">Program</h2>
      <form onSubmit={add("shows")} className="grid gap-2">{input("title", "Program adı")}
        <select name="day" aria-label="Gün" className="field">{"Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi Pazar".split(" ").map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</select>
        {input("start_time", "Başlangıç", "time")}{input("end_time", "Bitiş", "time")}
        <select name="dj_id" aria-label="DJ" className="field"><option value="">DJ yok</option>{d?.djs.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}</select>
        <button className="btn">Program ekle</button></form>
      {list("shows", r => `${r.title}, gün ${r.day}, ${r.start_time.slice(0, 5)}`)}</section>
  </div>;
}
