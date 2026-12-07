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
  ChevronDown,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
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

      <main id="main-content" className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden px-4 pt-6 pb-10 sm:pt-10 sm:pb-14">
          <div className="relative z-10 mx-auto max-w-5xl">
            <div className="grid gap-8 md:grid-cols-12 md:items-center">
              {/* Text Column */}
              <div className="md:col-span-7 space-y-5">
                <div
                  className="animate-rise inline-flex items-center gap-2 rounded-full bg-[#FFEAD6] px-3.5 py-1.5 text-xs font-bold text-[#A34800] border border-[#FF8A1F]/25"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF8A1F] animate-sparkle" />
                  <span>تكنولوجيا · ذكاء اصطناعي</span>
                </div>

                <h1
                  className="animate-rise font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-[#2B2D5C]"
                  style={{ animationDelay: "90ms" }}
                >
                  خلّي التكنولوجيا أسهل لابنك…
                  <span className="block text-[#A34800] mt-1">
                    وافتحيله باب المستقبل
                  </span>
                </h1>

                <p
                  className="animate-rise text-sm sm:text-base leading-relaxed text-[#35386E] max-w-xl"
                  style={{ animationDelay: "180ms" }}
                >
                  مع ميس أميرة، هنتعلم التكنولوجيا والذكاء الاصطناعي بطريقة مبسطة
                  وممتعة، من خلال شرح واضح وأسئلة وتطبيقات ومتابعة مستمرة.
                </p>

                {/* Highlight banner */}
                <div
                  className="animate-rise flex items-center gap-3 rounded-2xl bg-[#FAF9FD] p-3.5 border border-[#C5C2DF] shadow-sm"
                  style={{ animationDelay: "260ms" }}
                >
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
                <div
                  className="animate-rise flex flex-col sm:flex-row gap-3 pt-1"
                  style={{ animationDelay: "340ms" }}
                >
                  <Link
                    href="/register"
                    className="group btn-press btn-shine flex items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:shadow-lg"
                  >
                    <span>احجز مكانك الآن</span>
                    <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </Link>
                  <a
                    href="#journey"
                    className="btn-press flex items-center justify-center rounded-2xl bg-[#FAF9FD] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] border border-[#C5C2DF] hover:bg-[#EEEAF5] hover:border-[#FF8A1F]/40"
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
                  ].map((badge, i) => (
                    <div
                      key={badge.label}
                      className="animate-pop group flex items-center gap-2 rounded-xl bg-[#EEEAF5] px-3 py-2.5 border border-[#C5C2DF]/70 transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#FF8A1F]/40"
                      style={{ animationDelay: `${430 + i * 80}ms` }}
                    >
                      <badge.icon className="h-4 w-4 shrink-0 text-[#A34800] group-hover:animate-wiggle" />
                      <span className="text-[11px] sm:text-xs font-semibold text-[#2B2D5C]">
                        {badge.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Image Column */}
              <div className="md:col-span-5">
                <div
                  className="animate-pop relative mx-auto max-w-sm"
                  style={{ animationDelay: "220ms" }}
                >
                  <TiltCard max={5}>
                    <div className="animate-float-slow relative overflow-hidden rounded-3xl bg-[#2B2D5C] p-2 shadow-xl border-2 border-[#FAF9FD]">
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
                  </TiltCard>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll hint */}
          <a
            href="#about"
            aria-label="مرر للأسفل لاكتشاف المزيد"
            className="animate-fade relative z-10 mx-auto mt-8 hidden w-fit md:block text-[#484A7A] hover:text-[#FF8A1F] transition-colors"
            style={{ animationDelay: "1s" }}
          >
            <ChevronDown className="h-5 w-5 animate-bounce-soft" />
          </a>
        </section>

        {/* 2. ABOUT MISS AMIRA */}
        <section id="about" className="cv-auto bg-[#EEEAF5] px-4 py-12">
          <div className="mx-auto max-w-5xl grid gap-8 md:grid-cols-12 md:items-center">
            <Reveal
              variant="scale"
              className="md:col-span-5 order-2 md:order-1"
            >
              <div className="relative mx-auto max-w-sm">
                <div className="animate-float-slow relative overflow-hidden rounded-3xl bg-[#FAF9FD] p-2 shadow-lg border border-[#C5C2DF]">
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
            </Reveal>

            <div className="md:col-span-7 order-1 md:order-2 space-y-4">
              <Reveal>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                  مين هي ميس أميرة؟
                </h2>
              </Reveal>
              <Reveal delay={90}>
                <p className="text-sm sm:text-base leading-relaxed text-[#35386E]">
                  ميس أميرة، مُدرّسة تكنولوجيا وذكاء اصطناعي، تهتم بتبسيط
                  المعلومات ومساعدة الطلاب على فهم التكنولوجيا بطريقة سهلة تناسب
                  مرحلتهم الدراسية.
                </p>
              </Reveal>
              <Reveal delay={160}>
                <p className="text-sm sm:text-base leading-relaxed text-[#484A7A]">
                  تعتمد في الشرح على توصيل المعلومة وحل الأسئلة وتقييم مستوى
                  الطالب، مع متابعة مستمرة تساعده على تحسين أدائه.
                </p>
              </Reveal>
              <ul className="space-y-2.5 pt-2">
                {[
                  "توصيل المعلومة بأسلوب مبسط",
                  "حل أسئلة وتطبيقات كل حصة",
                  "متابعة مستمرة لكل طالب",
                ].map((point, i) => (
                  <li key={point}>
                    <Reveal
                      delay={220 + i * 80}
                      className="flex items-center gap-2.5 text-sm font-bold text-[#2B2D5C]"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF8A1F]" />
                      <span>{point}</span>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. STUDENT JOURNEY */}
        <section id="journey" className="cv-auto bg-[#FAF9FD] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                رحلة الطالب مع ميس أميرة
              </h2>
              <p className="text-sm text-[#484A7A]">
                خطوات واضحة ومتكررة كل أسبوع
              </p>
            </Reveal>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {JOURNEY_STEPS.map((step, i) => (
                <Reveal key={step.num} delay={i * 70} className="h-full">
                  <div className="group card-lift flex h-full items-start gap-3.5 rounded-2xl bg-[#EEEAF5] p-4 border border-[#E7E3F2]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2B2D5C] text-[#FF8A1F] font-display text-sm font-bold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                      {step.num}
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#2B2D5C]">
                        {step.title}
                      </h3>
                      <p className="text-xs text-[#484A7A] mt-1">{step.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* After Each Unit + Final Exam */}
            <Reveal variant="scale">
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
                      className="rounded-xl bg-[#FAF9FD] px-3.5 py-2 text-xs font-semibold text-[#2B2D5C] border border-[#C5C2DF]/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF8A1F]/50 hover:shadow-sm"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="group flex items-center gap-3 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8A1F]/20 text-[#FF8A1F]">
                    <Award className="h-5 w-5 group-hover:animate-wiggle" />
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
            </Reveal>
          </div>
        </section>

        {/* 4. SERVICES / FEATURES GRID */}
        <section id="services" className="cv-auto bg-[#E7E3F2] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <Reveal className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                كل اللي يحتاجه الطالب في مكان واحد
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {SERVICES.map((srv, i) => (
                <Reveal
                  key={srv.title}
                  delay={i * 55}
                  variant="scale"
                  className="h-full"
                >
                  <div className="group card-lift flex h-full flex-col items-center text-center gap-3 rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/60 shadow-xs">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFEAD6] text-[#A34800] transition-transform duration-300 group-hover:scale-110">
                      <srv.icon className="h-5 w-5 group-hover:animate-wiggle" />
                    </div>
                    <p className="font-display text-xs sm:text-sm font-bold text-[#2B2D5C]">
                      {srv.title}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. GRADE PACKAGES */}
        <section id="pricing" className="cv-auto bg-[#FAF9FD] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <Reveal className="text-center space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                اختار الصف الدراسي المناسب
              </h2>
              <p className="text-xs sm:text-sm text-[#484A7A]">
                اشتراك شهري — يُدفع حضورياً في أول حصة من الشهر
              </p>
            </Reveal>

            {packages.length === 0 ? (
              <Reveal variant="scale">
                <div className="rounded-3xl bg-[#EEEAF5] p-8 text-center border border-[#C5C2DF] space-y-3">
                  <p className="text-sm font-bold text-[#2B2D5C]">
                    لا توجد باقات متاحة حالياً في قاعدة البيانات.
                  </p>
                  <a
                    href={buildRegistrationInquiryLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-5 py-2.5 text-xs font-bold text-[#F7F6FC] hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>تواصل عبر واتساب للاستفسار</span>
                  </a>
                </div>
              </Reveal>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {packages.map((pkg, idx) => {
                  const isFeatured = idx === 1;
                  return (
                    <Reveal
                      key={pkg.id}
                      variant="scale"
                      delay={idx * 120}
                      className="h-full"
                    >
                      <TiltCard max={3.5} className="h-full">
                        <div
                          className={`rounded-3xl p-6 h-full flex flex-col justify-between border transition-shadow duration-300 hover:shadow-xl ${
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
                                      isFeatured
                                        ? "text-[#C5C2DF]"
                                        : "text-[#484A7A]"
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
                                    isFeatured
                                      ? "text-[#C5C2DF]"
                                      : "text-[#484A7A]"
                                  }`}
                                >
                                  جنيه / شهرياً
                                </span>
                              </div>
                            </div>

                            <p
                              className={`text-xs leading-relaxed ${
                                isFeatured
                                  ? "text-[#C5C2DF]"
                                  : "text-[#35386E]"
                              }`}
                            >
                              {pkg.features.join(" · ")}
                            </p>
                          </div>

                          <div className="pt-5 flex flex-col sm:flex-row gap-2.5">
                            <Link
                              href={`/register?package=${pkg.id}`}
                              className="group btn-press btn-shine flex-1 flex items-center justify-center rounded-2xl bg-[#FF8A1F] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C]"
                            >
                              سجّل في هذا الصف
                              <ArrowLeft className="h-3.5 w-3.5 me-1.5 transition-transform duration-300 group-hover:-translate-x-1" />
                            </Link>
                            <a
                              href={buildRegistrationInquiryLink(pkg.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`btn-press flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold ${
                                isFeatured
                                  ? "bg-[#35386E] text-[#F7F6FC] hover:bg-[#484A7A]"
                                  : "bg-[#FAF9FD] text-[#2B2D5C] border border-[#C5C2DF] hover:bg-[#E7E3F2] hover:border-[#27734D]/50"
                              }`}
                            >
                              <MessageCircle className="h-4 w-4 text-[#27734D]" />
                              <span>اسأل عن المواعيد</span>
                            </a>
                          </div>
                        </div>
                      </TiltCard>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 6. WHY MISS AMIRA (DARK SECTION) */}
        <section className="cv-auto bg-[#35386E] text-[#F7F6FC] px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-6">
            <Reveal className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                ليه تختار ميس أميرة؟
              </h2>
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_POINTS.map((point, i) => (
                <Reveal key={point} delay={i * 60} className="h-full">
                  <div className="group card-lift card-lift-dark flex h-full items-center gap-3 rounded-2xl bg-[#2B2D5C] p-4 border border-[#484A7A]">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF8A1F]/20 text-[#FF8A1F]">
                      <CheckCircle2 className="h-4 w-4 group-hover:animate-wiggle" />
                    </div>
                    <span className="text-sm font-bold">{point}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FAQ ACCORDION */}
        <section id="faq" className="cv-auto bg-[#EEEAF5] px-4 py-12">
          <div className="mx-auto max-w-3xl space-y-6">
            <Reveal className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
                الأسئلة الشائعة
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <FaqAccordion packages={packages} />
            </Reveal>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
