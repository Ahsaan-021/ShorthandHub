import type { Metadata } from "next";
import "@fontsource-variable/literata";
import "@fontsource-variable/source-sans-3";
import { Providers } from "@/components/providers/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { APP_DESCRIPTION, APP_NAME, APP_URL } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: `${APP_NAME}: English to Pitman Shorthand Converter`, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: ["Pitman shorthand", "English to shorthand converter", "Pitman New Era", "Pitman 2000", "learn shorthand", "shorthand outlines", "Pitman course"],
  authors: [{ name: "Ahsan Yousaf", url: "https://ahsan-yousaf-portfolio.vercel.app/" }],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: { siteName: APP_NAME, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#1e3a6e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <Providers>
          <Header />
          <main className="min-h-screen pt-16">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
