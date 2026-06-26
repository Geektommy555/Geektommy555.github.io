import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { getAllCategories, getPostsByCategory } from "@/lib/content";

type CategoryPageProps = {
  params: Promise<{
    category: string;
  }>;
};

export function generateStaticParams() {
  return getAllCategories().map((category) => ({
    category
  }));
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const posts = getPostsByCategory(decodedCategory);

  if (posts.length === 0) {
    notFound();
  }

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <Link className="text-sm text-slate-500 transition hover:text-slate-900" href="/categories">
          返回分类总览
        </Link>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Category</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">{decodedCategory}</h1>
        <p className="mt-4 text-base text-slate-700">共收录 {posts.length} 篇文章，按日期倒序展示。</p>
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <ArticleCard key={post.fullSlug} post={post} />
        ))}
      </div>
    </section>
  );
}
