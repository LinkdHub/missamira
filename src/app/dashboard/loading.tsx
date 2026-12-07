import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardLoading() {
  return (
    <DashboardShell title="جاري التحميل...">
      <div className="space-y-5 animate-pulse">
        <div className="space-y-2">
          <div className="h-7 w-44 rounded-xl bg-[#FAF9FD]/90" />
          <div className="h-4 w-64 rounded-lg bg-[#FAF9FD]/60" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[#FAF9FD]/85 border border-[#C5C2DF]/60"
            />
          ))}
        </div>

        <div className="space-y-3">
          <div className="h-16 rounded-2xl bg-[#FAF9FD]/85 border border-[#C5C2DF]/60" />
          <div className="h-16 rounded-2xl bg-[#FAF9FD]/85 border border-[#C5C2DF]/60" />
          <div className="h-16 rounded-2xl bg-[#FAF9FD]/85 border border-[#C5C2DF]/60" />
        </div>
      </div>
    </DashboardShell>
  );
}
