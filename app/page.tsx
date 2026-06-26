import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { formatDisplayDate } from "@/lib/date";
import { getAllCategories, getAllTags, getLatestPosts } from "@/lib/content";

const featureCards = [
  {
    title: "按日期归档",
    description: "围绕每日简报组织内容，方便按天、月、年回看 GitHub 热点。"
  },
  {
    title: "分类与标签",
    description: "支持从赛道、主题和标签切入，快速定位相关项目与分析。"
  },
  {
    title: "全文搜索",
    description: "后续将接入 Pagefind，为静态站提供轻量、可部署的站内检索。"
  }
];

export default function HomePage() {
  const latestPosts = getLatestPosts(10);
  const categories = getAllCategories();
  const tags = getAllTags();
  const latestUpdate = latestPosts[0]?.date;

  return (
    <section data-pagefind-ignore="all" className="space-y-10">
      <div className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_80px_rgba(31,41,55,0.08)] backdrop-blur">
        <div className="grid gap-10 px-8 py-12 sm:px-12 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--accent-strong)]">
              Codex Knowledge Site
            </p>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl leading-tight font-semibold text-slate-900 sm:text-5xl">
                GitHub 开源项目每日热点投资简报知识库
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
                这是一个面向团队内部使用的静态知识库网站，用于沉淀每天由 Codex 生成的 GitHub
                热点项目研判内容，后续将支持文章归档、分类筛选、标签浏览和全文检索。
              </p>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-amber-200/60 bg-amber-50/90 p-6 text-slate-800">
            <p className="text-sm uppercase tracking-[0.2em] text-amber-700">一期范围</p>
            <ul className="mt-4 space-y-3 text-sm leading-7">
              <li>静态站点架构</li>
              <li>Markdown 内容驱动</li>
              <li>App Router + TypeScript + Tailwind CSS</li>
              <li>为后续搜索、归档和自动化脚本预留结构</li>
            </ul>
            {latestUpdate ? (
              <p className="mt-6 border-t border-amber-200 pt-4 text-sm text-amber-900">
                最近更新时间：{formatDisplayDate(latestUpdate)}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {featureCards.map((card) => (
          <article
            key={card.title}
            className="rounded-[1.5rem] border border-[var(--line)] bg-white/70 p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]"
          >
            <h2 className="text-xl font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-700">{card.description}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.5fr]">
        <section className="rounded-[1.75rem] border border-[var(--line)] bg-white/75 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Latest Posts</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">最新 10 篇文章</h2>
            </div>
            <p className="text-sm text-slate-500">共 {latestPosts.length} 篇</p>
          </div>

          <div className="mt-6 space-y-4">
            {latestPosts.map((post) => (
              <ArticleCard key={post.fullSlug} post={post} />
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Categories</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category}
                  className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-200"
                  href={`/categories/${encodeURIComponent(category)}`}
                >
                  {category}
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Tags</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag}
                  className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 transition hover:bg-amber-100"
                  href={`/tags/${encodeURIComponent(tag)}`}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
