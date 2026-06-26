import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { formatDisplayDate } from "@/lib/date";
import { getAllArchiveDays, getArchiveDateNavigation, getPostsByDate } from "@/lib/content";

type ArchiveDayPageProps = {
  params: Promise<{
    year: string;
    month: string;
    day: string;
  }>;
};

export function generateStaticParams() {
  return getAllArchiveDays().map((day) => ({
    year: day.year,
    month: day.month,
    day: day.day
  }));
}

export default async function ArchiveDayPage({ params }: ArchiveDayPageProps) {
  const { year, month, day } = await params;
  const posts = getPostsByDate(year, month, day);
  const navigation = getArchiveDateNavigation(year, month, day);
  const archiveDate = `${year}-${month}-${day}`;

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <Link className="text-sm text-slate-500 transition hover:text-slate-900" href={`/archive/${year}/${month}`}>
          返回月份归档
        </Link>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Archive Day</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">{formatDisplayDate(archiveDate)}</h1>
        <p className="mt-4 text-base text-slate-700">当天共 {posts.length} 篇文章。</p>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="这一天还没有收录文章"
          body="你可以返回上一级归档继续浏览其他日期，或稍后再回来查看是否有新增内容。"
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <ArticleCard key={post.fullSlug} post={post} />
          ))}
        </div>
      )}

      <nav
        aria-label="Date navigation"
        className="grid gap-4 rounded-[2rem] border border-[var(--line)] bg-white/75 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] md:grid-cols-2"
      >
        <ArchiveDateCard direction="上一篇日期" item={navigation.previousDate} />
        <ArchiveDateCard direction="下一篇日期" item={navigation.nextDate} />
      </nav>
    </section>
  );
}

type ArchiveDateCardProps = {
  direction: string;
  item: {
    year: string;
    month: string;
    day: string;
    date: string;
    count: number;
  } | null;
};

function ArchiveDateCard({ direction, item }: ArchiveDateCardProps) {
  if (!item) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50/80 p-5 text-sm text-slate-500">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{direction}</p>
        <p className="mt-3">已经没有更多日期了</p>
      </div>
    );
  }

  return (
    <Link
      className="rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:bg-amber-50/50"
      href={`/archive/${item.year}/${item.month}/${item.day}`}
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-strong)]">{direction}</p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{formatDisplayDate(item.date)}</h2>
      <p className="mt-2 text-sm text-slate-500">{item.count} 篇文章</p>
    </Link>
  );
}
