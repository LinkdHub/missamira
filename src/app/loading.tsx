export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] flex flex-col">
      <div className="h-16 border-b border-[#C5C2DF]/60 bg-[#FAF9FD]" />
      <main id="main-content" className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 space-y-6 animate-pulse">
        <div className="h-8 w-56 rounded-2xl bg-[#FAF9FD]/80" />
        <div className="h-4 w-72 rounded-xl bg-[#FAF9FD]/60" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-44 rounded-3xl bg-[#FAF9FD]/80 border border-[#C5C2DF]/60" />
          <div className="h-44 rounded-3xl bg-[#FAF9FD]/80 border border-[#C5C2DF]/60" />
        </div>
      </main>
    </div>
  );
}
