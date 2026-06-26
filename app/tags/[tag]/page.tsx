import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { getAllTags, getPostsByTag } from "@/lib/content";

type TagPageProps = {
  params: Promise<{
    tag: string;
  }>;
};

export function generateStaticParams() {
  return getAllTags().map((tag) => ({
    tag
  }));
}

export default async function TagDetailPage({ params }: TagPageProps) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);
  const posts = getPostsByTag(decodedTag);

  if (posts.length === 0) {
    notFound();
  }

  return (
    <section data-pagefind-ignore="all" className="mx-auto max-w-5xl space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
        <Link className="text-sm text-slate-500 transition hover:text-slate-900" href="/tags">
          返回标签总览
        </Link>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Tag</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">#{decodedTag}</h1>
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
