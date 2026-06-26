import Link from "next/link";
import type { Post } from "@/lib/content";
import { formatDisplayDate } from "@/lib/date";

type ArticleCardProps = {
  post: Post;
};

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="rounded-[1.5rem] border border-[var(--line)] bg-white/85 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)] sm:p-6">
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <span>{formatDisplayDate(post.date)}</span>
        <Link
          className="rounded-full bg-amber-100 px-3 py-1 text-amber-950 transition hover:bg-amber-200"
          href={`/categories/${encodeURIComponent(post.category)}`}
        >
          {post.category}
        </Link>
      </div>

      <h2 className="mt-3 text-xl font-semibold text-slate-950 sm:text-2xl">
        <Link className="transition hover:text-[var(--accent-strong)]" href={post.urlPath}>
          {post.title}
        </Link>
      </h2>

      <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-[0.95rem]">{post.summary}</p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
        {post.tags.map((tag) => (
          <Link
            key={tag}
            className="rounded-full border border-slate-200 px-3 py-1 transition hover:border-amber-300 hover:bg-amber-50"
            href={`/tags/${encodeURIComponent(tag)}`}
          >
            #{tag}
          </Link>
        ))}
      </div>
    </article>
  );
}
