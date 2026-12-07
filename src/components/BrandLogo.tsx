import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  dark?: boolean;
  priority?: boolean;
}

export function BrandLogo({
  href = "/",
  subtitle = "تكنولوجيا · ذكاء اصطناعي",
  dark = false,
  priority = false,
}: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[#2B2D5C] shadow-sm ring-1 ring-[#FF8A1F]/30 transition-transform group-hover:scale-105">
        <Image
          src="/images/logo.png"
          alt="شعار ميس أميرة"
          fill
          sizes="40px"
          className="object-cover"
          priority={priority}
        />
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
