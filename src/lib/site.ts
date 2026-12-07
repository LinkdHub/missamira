/**
 * Resolves the canonical site origin for metadataBase, sitemap, robots, and JSON-LD.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export const SITE_CONFIG = {
  name: "ميس أميرة",
  shortName: "ميس أميرة",
  defaultTitle: "ميس أميرة | تكنولوجيا وذكاء اصطناعي",
  description:
    "مع ميس أميرة، هنتعلم التكنولوجيا والذكاء الاصطناعي بطريقة مبسطة وممتعة للصف السادس الابتدائي والصف الثالث الإعدادي، مع شرح واضح وتطبيقات عملية ومتابعة مستمرة عبر واتساب.",
  locale: "ar_EG",
  ogImage: "/images/og-image.jpg",
  ogImageAlt: "ميس أميرة - مُدرّسة تكنولوجيا وذكاء اصطناعي",
  keywords: [
    "ميس أميرة",
    "تكنولوجيا المعلومات",
    "ذكاء اصطناعي",
    "دروس تكنولوجيا",
    "الصف السادس الابتدائي",
    "الصف الثالث الإعدادي",
    "تعليم التكنولوجيا للأطفال",
    "حصص تكنولوجيا وذكاء اصطناعي",
  ],
} as const;
