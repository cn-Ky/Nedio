export const metadata = { title: "Hizmet şartları", alternates: { canonical: "/kosullar" } };
export default function Page() {
  return <main className="mx-auto max-w-xl px-5 py-6">
    <h1 className="text-3xl font-extrabold">Hizmet şartları</h1>
    <p>Son güncelleme: 25 Aralık 2026</p>
    <ul className="mt-4 list-disc space-y-3 pl-5">
      <li>Nedio bir canlı internet radyosudur. Yayın kesilebilir, hizmet değiştirilebilir veya sona erdirilebilir.</li>
      <li>Mesajlarda ve konuk yayınında hakaret, taciz, nefret söylemi, reklam ve hukuka aykırı içerik yasaktır.</li>
      <li>Yönetici mesajları silebilir ve konukları yayından alabilir.</li>
      <li>Yayındaki içerikleri izinsiz kaydedip dağıtmayın.</li>
      <li>Sorularınız için <a className="underline" href="/istek">İstek sayfasından</a> mesaj gönderebilirsiniz.</li>
    </ul>
  </main>;
}
