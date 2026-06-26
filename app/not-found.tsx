import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-8 py-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Not Found</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">你访问的页面不存在</h1>
        <p className="mt-4 text-base leading-8 text-slate-700">
          这通常表示文章路径、分类路径或标签路径不存在，或者页面还没有被收录到当前知识库中。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
          >
            返回首页
          </Link>
          <Link
            href="/archive"
            className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-950 transition hover:border-amber-500 hover:bg-amber-100"
          >
            去归档页看看
          </Link>
        </div>
      </div>

      <EmptyState
        title="可尝试的下一步"
        body="检查链接是否完整，或者从首页、归档、分类、标签和搜索页重新进入。"
      />
    </section>
  );
}
