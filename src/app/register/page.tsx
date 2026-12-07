import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { RegisterForm } from "@/components/RegisterForm";
import { getActivePackages } from "@/lib/packages";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "تسجيل طالب جديد",
  description:
    "احجز مكان ابنك الآن في مجموعات ميس أميرة لتعلّم التكنولوجيا والذكاء الاصطناعي. املأ استمارة التسجيل وسيتم تأكيد الحجز عبر واتساب خلال ٢٤ ساعة.",
  alternates: {
    canonical: "/register",
  },
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: "/register",
    siteName: SITE_CONFIG.name,
    title: "تسجيل طالب جديد | ميس أميرة",
    description:
      "احجز مكان ابنك الآن في مجموعات ميس أميرة لتعلّم التكنولوجيا والذكاء الاصطناعي، مع تأكيد الحجز عبر واتساب خلال ٢٤ ساعة.",
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "تسجيل طالب جديد | ميس أميرة",
    description:
      "احجز مكان ابنك الآن في مجموعات ميس أميرة لتعلّم التكنولوجيا والذكاء الاصطناعي.",
    images: [SITE_CONFIG.ogImage],
  },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const params = await searchParams;
  const packages = await getActivePackages();

  return (
    <div className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#C5C2DF]/60 bg-[#FAF9FD]">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <BrandLogo subtitle="" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl bg-[#EEEAF5] px-3 py-1.5 text-xs font-semibold text-[#2B2D5C] hover:bg-[#D8D3E6] transition-colors"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>الرئيسية</span>
            </Link>
          </div>
          <span className="rounded-full bg-[#FFEAD6] px-3 py-1 text-xs font-bold text-[#A34800]">
            تسجيل الطلبة
          </span>
        </div>
      </header>

      {/* Form Body */}
      <main id="main-content" className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="animate-rise space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
              تسجيل طالب جديد
            </h1>
            <p className="text-xs sm:text-sm text-[#484A7A]">
              املأ البيانات وسيتم تأكيد الحجز عبر واتساب خلال ٢٤ ساعة
            </p>
          </div>

          <div className="animate-rise" style={{ animationDelay: "120ms" }}>
            <RegisterForm
              packages={packages}
              initialPackageId={params.package}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
