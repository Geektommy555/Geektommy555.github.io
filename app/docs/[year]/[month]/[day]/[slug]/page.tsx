import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDisplayDate } from "@/lib/date";
import { ContentValidationError, getAllPosts, getPostBySlug, getPostNavigation } from "@/lib/content";

type PostPageProps = {
  params: Promise<{
    year: string;
    month: string;
    day: string;
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({
    year: post.year,
    month: post.month,
    day: post.day,
    slug: post.slug
  }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { year, month, day, slug } = await params;

  try {
    const post = await getPostBySlug([year, month, day, slug]);

    return {
      title: `${post.title} | codex-knowledge-site`,
      description: post.summary
    };
  } catch (error) {
    if (error instanceof ContentValidationError) {
      return {
        title: "文章不存在 | codex-knowledge-site"
      };
    }

    throw error;
  }
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { year, month, day, slug } = await params;
  const postSlug = [year, month, day, slug];
  let post;
  let navigation;

  try {
    post = await getPostBySlug(postSlug);
    navigation = getPostNavigation(postSlug);
  } catch (error) {
    if (error instanceof ContentValidationError) {
      notFound();
    }

    throw error;
  }

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <div data-pagefind-body className="space-y-8">
        <div className="space-y-5 rounded-[2rem] border border-[var(--line)] bg-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:px-8">
          <span className="sr-only" data-pagefind-meta={`date:${post.date}`} data-pagefind-filter={`date:${post.date}`}>
            {post.date}
          </span>
          <span
            className="sr-only"
            data-pagefind-meta={`category:${post.category}`}
            data-pagefind-filter={`category:${post.category}`}
          >
            {post.category}
          </span>
          <span className="sr-only" data-pagefind-meta={`summary:${post.summary}`}>
            {post.summary}
          </span>
          <span className="sr-only" data-pagefind-meta={`tags:${post.tags.join(", ")}`}>
            {post.tags.join(", ")}
          </span>
          {post.tags.map((tag) => (
            <span key={tag} className="sr-only" data-pagefind-filter={`tag:${tag}`}>
              {tag}
            </span>
          ))}

          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-950">{post.category}</span>
            <span>{formatDisplayDate(post.date)}</span>
            <span data-pagefind-meta={`source:${post.source}`}>来源：{post.source}</span>
          </div>

          <div className="space-y-4">
            <h1 data-pagefind-meta="title" className="text-3xl leading-tight font-semibold text-slate-950 sm:text-4xl">
              {post.title}
            </h1>
            <p className="max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">{post.summary}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <section className="rounded-[2rem] border border-[var(--line)] bg-white/85 px-6 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.05)] sm:px-8">
          <div className="article-content" dangerouslySetInnerHTML={{ __html: post.html }} />
        </section>
      </div>

      <div
        data-pagefind-ignore="all"
        className="space-y-8"
      >
        <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5 text-sm">
          <Link
            className="inline-flex rounded-full border border-slate-300 px-4 py-2 text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
            href="/"
          >
            返回首页
          </Link>
          <Link
            className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-amber-950 transition hover:border-amber-500 hover:bg-amber-100"
            href={`/archive/${post.year}/${post.month}/${post.day}`}
          >
            返回当天归档
          </Link>
        </div>

        <nav
          aria-label="Post navigation"
          className="grid gap-4 rounded-[2rem] border border-[var(--line)] bg-white/75 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] md:grid-cols-2"
        >
          <NavigationCard direction="上一篇" post={navigation.previousPost} emptyLabel="已经是最早的一篇文章" />
          <NavigationCard direction="下一篇" post={navigation.nextPost} emptyLabel="已经是最新的一篇文章" />
        </nav>
      </div>
    </article>
  );
}

type NavigationCardProps = {
  direction: string;
  post: {
    title: string;
    urlPath: string;
    date: string;
  } | null;
  emptyLabel: string;
};

function NavigationCard({ direction, post, emptyLabel }: NavigationCardProps) {
  if (!post) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50/80 p-5 text-sm text-slate-500">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{direction}</p>
        <p className="mt-3">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <Link
      className="rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:bg-amber-50/50"
      href={post.urlPath}
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-strong)]">{direction}</p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{post.title}</h2>
      <p className="mt-2 text-sm text-slate-500">{formatDisplayDate(post.date)}</p>
    </Link>
  );
}
