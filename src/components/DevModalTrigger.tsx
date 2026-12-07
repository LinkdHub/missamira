"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const DevModal = dynamic(
  () => import("./DevModal").then((mod) => mod.DevModal),
  { ssr: false }
);

export function DevModalTrigger() {
  const [devOpen, setDevOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setDevOpen(true)}
        className="hover:text-[#FF8A1F] transition-colors underline decoration-[#484A7A] underline-offset-4 cursor-pointer"
      >
        © 2026 تطوير وتصميم: م. زياد حسن · اضغط للتواصل
      </button>

      {devOpen && <DevModal open={devOpen} onClose={() => setDevOpen(false)} />}
    </>
  );
}
