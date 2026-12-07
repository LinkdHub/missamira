import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  dark?: boolean;
}

export function BrandLogo({
  href = "/",
  subtitle = "تكنولوجيا · ذكاء اصطناعي",
  dark = false,
}: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B2D5C] text-[#FF8A1F] font-display text-lg font-extrabold shadow-sm ring-1 ring-[#FF8A1F]/30 transition-transform group-hover:scale-105">
        أ
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-display text-base font-bold ${
            dark ? "text-[#F7F6FC]" : "text-[#2B2D5C]"
          }`}
        >
          ميس أميرة
        </span>
        {subtitle && (
          <span
            className={`text-[11px] font-medium ${
              dark ? "text-[#C5C2DF]" : "text-[#484A7A]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
}
