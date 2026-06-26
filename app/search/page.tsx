import { SearchClient } from "@/components/SearchClient";

export default function SearchPage() {
  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Search</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">全文搜索</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
          这里使用 Pagefind 提供纯静态全文搜索，不依赖数据库，也不需要服务端搜索接口。
        </p>
      </div>

      <SearchClient />
    </section>
  );
}
