export const metadata = { title: "Gizlilik politikası", alternates: { canonical: "/gizlilik" } };
export default function Page() {
  const h = "mt-6 mb-2 text-xl font-extrabold";
  return <main className="mx-auto max-w-xl px-5 py-6">
    <h1 className="text-3xl font-extrabold">Gizlilik politikası</h1>
    <p>Son güncelleme: 25 Aralık 2026</p>
    <h2 className={h}>Hangi verileri işliyoruz?</h2>
    <p>Google ile giriş yaptığınızda adınız, e-posta adresiniz ve profil fotoğrafı bağlantınız hesabınıza kaydedilir. Ayrıca gönderdiğiniz istek ve mesajları, dinleme başlangıç ve bitiş zamanlarınızı saklarız.</p>
    <h2 className={h}>Ne için kullanıyoruz?</h2>
    <p>Giriş yapmanız, yayını dinlemeniz, isteklerinizin yöneticiye ulaşması ve dinlenme istatistikleri için. Verilerinizi satmayız ve reklam için kullanmayız.</p>
    <h2 className={h}>Mikrofon</h2>
    <p>Mikrofonunuz yalnızca yayıncı sizi konuk aldığında ve tarayıcıda izin verdiğinizde açılır. Konuk olduğunuzda sesinizi tüm dinleyiciler duyar. Nedio yayını kaydetmez.</p>
    <h2 className={h}>Hizmet sağlayıcılar</h2>
    <p>Giriş için Google, hesap ve veritabanı için Supabase, canlı ses için LiveKit, barındırma için Vercel, yazı tipi için Google Fonts kullanılır. Veriler yurt dışındaki sunucularda işlenebilir.</p>
    <h2 className={h}>Tarayıcıda saklananlar</h2>
    <p>Oturum bilginiz ve tema tercihiniz tarayıcınızda tutulur.</p>
    <h2 className={h}>Haklarınız</h2>
    <p>Verilerinizi görmek, düzeltmek veya sildirmek için <a className="underline" href="/istek">İstek sayfasından</a> mesaj gönderebilirsiniz.</p>
  </main>;
}
