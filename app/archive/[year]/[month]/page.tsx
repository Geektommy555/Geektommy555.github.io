import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDisplayDate, formatYearMonthLabel } from "@/lib/date";
import { getAllArchiveMonths, getArchiveDays } from "@/lib/content";

type ArchiveMonthPageProps = {
  params: Promise<{
    year: string;
    month: string;
  }>;
};

export function generateStaticParams() {
  return getAllArchiveMonths().map((item) => ({
    year: item.year,
    month: item.month
  }));
}

export default async function ArchiveMonthPage({ params }: ArchiveMonthPageProps) {
  const { year, month } = await params;
  const days = getArchiveDays(year, month);

  if (days.length === 0) {
    notFound();
  }

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <Link className="text-sm text-slate-500 transition hover:text-slate-900" href={`/archive/${year}`}>
          返回年份归档
        </Link>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Archive Month</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">
          {formatYearMonthLabel(year, month)} 月归档
        </h1>
      </div>

      <div className="space-y-4">
        {days.map((day) => (
          <Link
            key={day.date}
            href={`/archive/${day.year}/${day.month}/${day.day}`}
            className="flex flex-col gap-4 rounded-[1.5rem] border border-[var(--line)] bg-white/80 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)] transition hover:border-amber-300 hover:bg-amber-50/40 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Day</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">{formatDisplayDate(day.date)}</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{day.count} 篇</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
