import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-alexandria",
  display: "swap",
});

const ibmPlex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ميس أميرة | تكنولوجيا وذكاء اصطناعي",
  description:
    "مع ميس أميرة، هنتعلم التكنولوجيا والذكاء الاصطناعي بطريقة مبسطة وممتعة للصف السادس الابتدائي والصف الثالث الإعدادي.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${alexandria.variable} ${ibmPlex.variable}`}
    >
      <body className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] antialiased selection:bg-[#FF8A1F]/20 selection:text-[#2B2D5C]">
        {children}
      </body>
    </html>
  );
}
