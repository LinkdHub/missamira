import Image from "next/image";
import Link from "next/link";
import {
  CalendarCheck,
  Wallet,
  MessageCircle,
  Award,
  BookOpen,
  Cpu,
  FileCheck2,
  ClipboardList,
  FileText,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { FaqAccordion } from "@/components/FaqAccordion";
import { getActivePackages } from "@/lib/packages";
import { buildFaqItems } from "@/lib/faq";
import { getSiteUrl, SITE_CONFIG } from "@/lib/site";
import {
  buildRegistrationInquiryLink,
  MISS_AMIRA_WHATSAPP,
} from "@/lib/whatsapp";
import { toArabicDigits } from "@/lib/format";

export const revalidate = 60;

const JOURNEY_STEPS = [
  {
    num: "١",
    title: "اختبار ورقي سريع",
    desc: "في بداية الحصة.",
  },
  {
    num: "٢",
    title: "شرح الدرس",
    desc: "تبسيط المفاهيم الجديدة.",
  },
  {
    num: "٣",
    title: "حل الأسئلة والتطبيقات",
    desc: "تدريب عملي في نفس الحصة.",
  },
  {
    num: "٤",
    title: "تحديد الواجب المنزلي",
    desc: "واجب واضح يثبت الدرس.",
  },
  {
    num: "٥",
    title: "تسليم ومراجعة الواجب",
    desc: "تصحيح في الحصة التالية.",
  },
  {
    num: "٦",
    title: "متابعة مستوى الطالب",
    desc: "تقييم مستمر لتطوره.",
  },
];

const POST_UNIT_CHIPS = [
  "ملخص الوحدة",
  "أسئلة وتدريبات",
  "ملف PDF للتقييمات",
  "مراجعة وحل",
  "امتحان الوحدة",
];

const SERVICES = [
  { icon: BookOpen, title: "شرح مبسط للدروس" },
  { icon: Cpu, title: "تبسيط التكنولوجيا والـ AI" },
  { icon: CheckCircle2, title: "حل الأسئلة والتدريبات" },
  { icon: ClipboardList, title: "الواجبات المنزلية" },
  { icon: FileCheck2, title: "امتحانات وتقييمات ورقية" },
  { icon: FileText, title: "ملخصات الدروس والوحدات" },
  { icon: BookOpen, title: "توفير الكتاب الدراسي" },
  { icon: MessageCircle, title: "متابعة عبر واتساب" },
];

const WHY_POINTS = [
  "شرح مبسط يناسب عمر الطالب",
  "التركيز على الفهم",
  "تقييم مستمر",
  "مراجعة الواجبات",
  "ملخصات وتدريبات",
  "متابعة عبر واتساب",
];

export default async function HomePage() {
  const packages = await getActivePackages();
  const siteUrl = getSiteUrl();
  const faqItems = buildFaqItems(packages);
  const heroGradesLabel =
    packages.length > 0
      ? `مجموعات ${packages.map((p) => p.name).join(" و")} — حصص أسبوعية منتظمة`
      : "مجموعات دراسية — حصص أسبوعية منتظمة";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: SITE_CONFIG.name,
        url: siteUrl,
        description: SITE_CONFIG.description,
        logo: `${siteUrl}/images/logo.png`,
        image: `${siteUrl}${SITE_CONFIG.ogImage}`,
        telephone: `+${MISS_AMIRA_WHATSAPP}`,
        areaServed: "Egypt",
        availableLanguage: ["Arabic"],
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#teacher`,
        name: "ميس أميرة",
        jobTitle: "مُدرّسة تكنولوجيا وذكاء اصطناعي",
        image: `${siteUrl}/images/portfolio-image-one.png`,
        worksFor: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      ...(packages.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${siteUrl}/#courses`,
              name: "باقات الصفوف الدراسية - ميس أميرة",
              itemListElement: packages.map((pkg, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                item: {
                  "@type": "Course",
                  name: `${pkg.name} — تكنولوجيا وذكاء اصطناعي`,
                  description: pkg.features.join(" · "),
                  provider: { "@id": `${siteUrl}/#organization` },
                  offers: {
                    "@type": "Offer",
                    price: pkg.monthly_price,
                    priceCurrency: "EGP",
                    availability: "https://schema.org/InStock",
                    url: `${siteUrl}/register?package=${pkg.id}`,
                  },
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#D8D3E6] text-[#2B2D5C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="px-4 pt-6 pb-10 sm:pt-10 sm:pb-14">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-8 md:grid-cols-12 md:items-center">
              {/* Text Column */}
              <div className="md:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFEAD6] px-3.5 py-1.5 text-xs font-bold text-[#A34800] border border-[#FF8A1F]/25">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF8A1F]" />
                  <span>تكنولوجيا · ذكاء اصطناعي</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-[#2B2D5C]">
                  خلّي التكنولوجيا أسهل لابنك…
                  <span className="block text-[#A34800] mt-1">
                    وافتحيله باب المستقبل
                  </span>
                </h1>

                <p className="text-sm sm:text-base leading-relaxed text-[#35386E] max-w-xl">
                  مع ميس أميرة، هنتعلم التكنولوجيا والذكاء الاصطناعي بطريقة مبسطة
                  وممتعة، من خلال شرح واضح وأسئلة وتطبيقات ومتابعة مستمرة.
                </p>

                {/* Highlight banner */}
                <div className="flex items-center gap-3 rounded-2xl bg-[#FAF9FD] p-3.5 border border-[#C5C2DF] shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B2D5C] text-[#FF8A1F]">
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold text-[#2B2D5C]">
                      {heroGradesLabel}
                    </p>
                    <p className="text-[#484A7A] mt-0.5">
                      اشتراك شهري — دفع حضوري
                    </p>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    href="/register"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:opacity-95 transition-opacity"
                  >
                    <span>احجز مكانك الآن</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <a
                    href="#journey"
                    className="flex items-center justify-center rounded-2xl bg-[#FAF9FD] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] border border-[#C5C2DF] hover:bg-[#EEEAF5] transition-colors"
                  >
                    اكتشف نظام الدراسة
                  </a>
                </div>

                {/* 4 Hero Feature Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                  {[
                    { icon: CalendarCheck, label: "حصص أسبوعية منتظمة" },
                    { icon: Wallet, label: "اشتراك شهري مرن" },
                    { icon: MessageCircle, label: "متابعة واتساب" },
                    { icon: Award, label: "تقييم مستمر" },
                  ].map((badge) => (
                    <div
                      key={badge.label}
                      className="flex items-center gap-2 rounded-xl bg-[#EEEAF5] px-3 py-2.5 border border-[#C5C2DF]/70"
                    >
                      <badge.icon className="h-4 w-4 shrink-0 text-[#A34800]" />
                      <span className="text-[11px] sm:text-xs font-semibold text-[#2B2D5C]">
                        {badge.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Image Column */}
              <div className="md:col-span-5">
                <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl bg-[#2B2D5C] p-2 shadow-xl border-2 border-[#FAF9FD]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/portfolio-image-one.png"
                      alt="ميس أميرة - مُدرّسة تكنولوجيا وذكاء اصطناعي"
                      fill
                      priority
                      fetchPriority="high"
                      quality={85}
                      sizes="(max-width: 768px) 360px, 420px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT MISS AMIRA */}
        <section id="about" className="cv-auto bg-[#EEEAF5] px-4 py-12">
          <div className="mx-auto max-w-5xl grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5 order-2 md:order-1">
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl bg-[#FAF9FD] p-2 shadow-lg border border-[#C5C2DF]">
                <div className="relative aspect-[4/4] w-full overflow-hidden rounded-2xl">
                  <Image
                    src="/images/portfolio-image-two.png"
                    alt="ميس أميرة أثناء الشرح"
                    fill
                    quality={80}
                    sizes="(max-width: 768px) 360px, 400px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-7 order-1 md:order-2 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                مين هي ميس أميرة؟
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#35386E]">
                ميس أميرة، مُدرّسة تكنولوجيا وذكاء اصطناعي، تهتم بتبسيط المعلومات
                ومساعدة الطلاب على فهم التكنولوجيا بطريقة سهلة تناسب مرحلتهم
                الدراسية.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#484A7A]">
                تعتمد في الشرح على توصيل المعلومة وحل الأسئلة وتقييم مستوى
                الطالب، مع متابعة مستمرة تساعده على تحسين أدائه.
              </p>
              <ul className="space-y-2.5 pt-2">
                {[
                  "توصيل المعلومة بأسلوب مبسط",
                  "حل أسئلة وتطبيقات كل حصة",
                  "متابعة مستمرة لكل طالب",
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 text-sm font-bold text-[#2B2D5C]"
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF8A1F]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. STUDENT JOURNEY */}
        <section id="journey" className="cv-auto bg-[#FAF9FD] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-8">
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                رحلة الطالب مع ميس أميرة
              </h2>
              <p className="text-sm text-[#484A7A]">
                خطوات واضحة ومتكررة كل أسبوع
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {JOURNEY_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="flex items-start gap-3.5 rounded-2xl bg-[#EEEAF5] p-4 border border-[#E7E3F2]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2B2D5C] text-[#FF8A1F] font-display text-sm font-bold">
                    {step.num}
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#2B2D5C]">
                      {step.title}
                    </h3>
                    <p className="text-xs text-[#484A7A] mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* After Each Unit + Final Exam */}
            <div className="rounded-3xl bg-[#E7E3F2] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#2B2D5C]">
                  بعد كل وحدة
                </h3>
                <span className="rounded-full bg-[#FFEAD6] px-3 py-1 text-xs font-bold text-[#A34800]">
                  كل التقييمات ورقية حالياً
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {POST_UNIT_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-xl bg-[#FAF9FD] px-3.5 py-2 text-xs font-semibold text-[#2B2D5C] border border-[#C5C2DF]/70"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC]">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8A1F]/20 text-[#FF8A1F]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold">
                    نهاية المنهج: امتحان نهائي شامل
                  </p>
                  <p className="text-xs text-[#C5C2DF] mt-0.5">
                    وشهادة تقدير لصاحب أعلى درجة
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SERVICES / FEATURES GRID */}
        <section id="services" className="cv-auto bg-[#E7E3F2] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center text-[#2B2D5C]">
              كل اللي يحتاجه الطالب في مكان واحد
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {SERVICES.map((srv) => (
                <div
                  key={srv.title}
                  className="flex flex-col items-center text-center gap-3 rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/60 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFEAD6] text-[#A34800]">
                    <srv.icon className="h-5 w-5" />
                  </div>
                  <p className="font-display text-xs sm:text-sm font-bold text-[#2B2D5C]">
                    {srv.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. GRADE PACKAGES */}
        <section id="pricing" className="cv-auto bg-[#FAF9FD] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                اختار الصف الدراسي المناسب
              </h2>
              <p className="text-xs sm:text-sm text-[#484A7A]">
                اشتراك شهري — يُدفع حضورياً في أول حصة من الشهر
              </p>
            </div>

            {packages.length === 0 ? (
              <div className="rounded-3xl bg-[#EEEAF5] p-8 text-center border border-[#C5C2DF] space-y-3">
                <p className="text-sm font-bold text-[#2B2D5C]">
                  لا توجد باقات متاحة حالياً في قاعدة البيانات.
                </p>
                <a
                  href={buildRegistrationInquiryLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-5 py-2.5 text-xs font-bold text-[#F7F6FC] hover:opacity-95 transition-opacity"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>تواصل عبر واتساب للاستفسار</span>
                </a>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {packages.map((pkg, idx) => {
                  const isFeatured = idx === 1;
                  return (
                    <div
                      key={pkg.id}
                      className={`rounded-3xl p-6 flex flex-col justify-between border ${
                        isFeatured
                          ? "bg-[#2B2D5C] text-[#F7F6FC] border-[#2B2D5C] shadow-lg"
                          : "bg-[#EEEAF5] text-[#2B2D5C] border-[#C5C2DF]"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-extrabold">
                              {pkg.name}
                            </h3>
                            {pkg.subtitle && (
                              <p
                                className={`text-xs mt-0.5 ${
                                  isFeatured ? "text-[#C5C2DF]" : "text-[#484A7A]"
                                }`}
                              >
                                {pkg.subtitle}
                              </p>
                            )}
                          </div>
                          <div className="text-left">
                            <span className="font-display text-2xl font-extrabold text-[#FF8A1F]">
                              {toArabicDigits(pkg.monthly_price)}
                            </span>
                            <span
                              className={`block text-[11px] ${
                                isFeatured ? "text-[#C5C2DF]" : "text-[#484A7A]"
                              }`}
                            >
                              جنيه / شهرياً
                            </span>
                          </div>
                        </div>

                        <p
                          className={`text-xs leading-relaxed ${
                            isFeatured ? "text-[#C5C2DF]" : "text-[#35386E]"
                          }`}
                        >
                          {pkg.features.join(" · ")}
                        </p>
                      </div>

                      <div className="pt-5 flex flex-col sm:flex-row gap-2.5">
                        <Link
                          href={`/register?package=${pkg.id}`}
                          className="flex-1 flex items-center justify-center rounded-2xl bg-[#FF8A1F] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C] hover:opacity-95 transition-opacity"
                        >
                          سجّل في هذا الصف
                        </Link>
                        <a
                          href={buildRegistrationInquiryLink(pkg.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold transition-colors ${
                            isFeatured
                              ? "bg-[#35386E] text-[#F7F6FC] hover:bg-[#484A7A]"
                              : "bg-[#FAF9FD] text-[#2B2D5C] border border-[#C5C2DF] hover:bg-[#E7E3F2]"
                          }`}
                        >
                          <MessageCircle className="h-4 w-4 text-[#27734D]" />
                          <span>اسأل عن المواعيد</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 6. WHY MISS AMIRA (DARK SECTION) */}
        <section className="cv-auto bg-[#35386E] text-[#F7F6FC] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center">
              ليه تختار ميس أميرة؟
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_POINTS.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-3 rounded-2xl bg-[#2B2D5C] p-4 border border-[#484A7A]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF8A1F]/20 text-[#FF8A1F]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FAQ ACCORDION */}
        <section id="faq" className="cv-auto bg-[#EEEAF5] px-4 py-12">
          <div className="mx-auto max-w-3xl space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center text-[#2B2D5C]">
              الأسئلة الشائعة
            </h2>
            <FaqAccordion packages={packages} />
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
