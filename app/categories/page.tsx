import Link from "next/link";
import { getCategorySummaries } from "@/lib/content";

export default function CategoriesPage() {
  const categories = getCategorySummaries();

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Categories</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">分类总览</h1>
        <p className="mt-4 text-base leading-8 text-slate-700">所有分类都来自 Markdown frontmatter，并显示当前已收录的文章数量。</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/categories/${encodeURIComponent(category.name)}`}
            className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] transition hover:border-amber-300 hover:bg-amber-50/40"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Category</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">{category.name}</h2>
              </div>
              <span className="rounded-full bg-amber-100 px-4 py-2 text-sm text-amber-950">{category.count} 篇</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
