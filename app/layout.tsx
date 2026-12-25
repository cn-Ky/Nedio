import "./globals.css";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import { Shell } from "@/lib/player";
import { site } from "@/lib/site";
config.autoAddCss = false;
const description = "Nedio canlı internet radyosu: canlı yayın, program akışı, DJ'ler ve şarkı istekleri.";
export const metadata = {
  metadataBase: new URL(site), description,
  title: { default: "Nedio canlı radyo", template: "%s | Nedio" },
  openGraph: { title: "Nedio canlı radyo", description, siteName: "Nedio", locale: "tr_TR", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="tr" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){}" }} /></head>
    <body><Shell>{children}
      <footer className="flex justify-center gap-4 py-4 text-sm underline"><a href="/gizlilik" target="_blank">Gizlilik politikası</a><a href="/kosullar" target="_blank">Hizmet şartları</a></footer>
    </Shell></body>
  </html>;
}
