import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDisplayDate, formatYearMonthLabel } from "@/lib/date";
import { getArchiveMonths, getArchiveYears } from "@/lib/content";

type ArchiveYearPageProps = {
  params: Promise<{
    year: string;
  }>;
};

export function generateStaticParams() {
  return getArchiveYears().map((item) => ({
    year: item.year
  }));
}

export default async function ArchiveYearPage({ params }: ArchiveYearPageProps) {
  const { year } = await params;
  const months = getArchiveMonths(year);

  if (months.length === 0) {
    notFound();
  }

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <Link className="text-sm text-slate-500 transition hover:text-slate-900" href="/archive">
          返回归档总览
        </Link>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Archive Year</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">{year} 年归档</h1>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {months.map((month) => (
          <Link
            key={`${month.year}-${month.month}`}
            href={`/archive/${month.year}/${month.month}`}
            className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] transition hover:border-amber-300 hover:bg-amber-50/40"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Month</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  {formatYearMonthLabel(month.year, month.month)}
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{month.count} 篇</span>
            </div>
            <p className="mt-5 text-sm text-slate-600">最近更新：{formatDisplayDate(month.latestDate)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
