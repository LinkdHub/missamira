"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealVariant = "up" | "scale" | "fade";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** stagger delay in ms before the reveal transition starts */
  delay?: number;
  variant?: RevealVariant;
}

/**
 * IntersectionObserver-driven scroll reveal.
 * Children render fully in SSR; JS only toggles `.is-visible`.
 * Without JS or with reduced-motion, the `.reveal` styles never apply
 * (see globals.css), so content is always visible.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            io.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      data-variant={variant}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
