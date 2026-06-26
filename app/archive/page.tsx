import Link from "next/link";
import { formatDisplayDate } from "@/lib/date";
import { getArchiveYears } from "@/lib/content";

export default function ArchiveIndexPage() {
  const years = getArchiveYears();

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Archive</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">按年份浏览知识库归档</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
          所有归档数据都直接来自 `content/` 目录下的 Markdown 文章，按时间倒序展示，方便快速回看历史简报。
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {years.map((year) => (
          <Link
            key={year.year}
            href={`/archive/${year.year}`}
            className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] transition hover:border-amber-300 hover:bg-amber-50/40"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Year</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">{year.year}</h2>
              </div>
              <span className="rounded-full bg-amber-100 px-4 py-2 text-sm text-amber-950">{year.count} 篇</span>
            </div>
            <p className="mt-5 text-sm text-slate-600">最近更新：{formatDisplayDate(year.latestDate)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
