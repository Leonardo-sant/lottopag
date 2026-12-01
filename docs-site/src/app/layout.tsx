import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { DocsHeader } from "@docs/components/docs-header";
import { Sidebar } from "@docs/components/sidebar";
import { DocsStoreProvider } from "@docs/components/docs-store";
import { ValuesDrawer } from "@docs/components/values-drawer";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_DOCS_URL?.trim() || "";

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "Documentação da API · Lottopag",
    template: "%s · Docs Lottopag",
  },
  description:
    "Guia de integração da API externa da Lottopag: autenticação OAuth, saldo, extrato, QR Codes Pix, pagamentos Pix em duas etapas e webhooks assinados.",
  applicationName: "Docs Lottopag",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Docs Lottopag",
  },
  robots: siteUrl ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0e0e10",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${instrumentSans.variable} ${jetbrainsMono.variable} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#conteudo"
          className="sr-only z-[60] rounded-full bg-brand px-4 py-2 font-semibold text-coal-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Pular para o conteúdo
        </a>
        <DocsStoreProvider>
        <DocsHeader />
        <ValuesDrawer />
        <div className="lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
          <aside className="sticky top-[calc(var(--header-h)+2px)] hidden self-start h-[calc(100dvh-var(--header-h)-2px)] overflow-y-auto border-r border-rule lg:block">
            <Sidebar />
          </aside>
          <main id="conteudo" tabIndex={-1} className="min-w-0 outline-none">
            {children}
          </main>
        </div>
        </DocsStoreProvider>
      </body>
    </html>
  );
}
