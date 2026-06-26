"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/EmptyState";

type FilterMap = Record<string, Record<string, number>>;

type SearchMeta = {
  title?: string;
  summary?: string;
  date?: string;
  category?: string;
  tags?: string;
  source?: string;
};

type SearchResultData = {
  url: string;
  excerpt: string;
  meta: SearchMeta;
};

type SearchResultHandle = {
  data: () => Promise<SearchResultData>;
};

type SearchResponse = {
  results: SearchResultHandle[];
};

type SearchOptions = {
  filters?: Record<string, string | string[]>;
};

type PagefindModule = {
  init: () => Promise<void> | void;
  options: (options: { bundlePath: string }) => Promise<void> | void;
  filters: () => Promise<FilterMap>;
  debouncedSearch: (term: string, options?: SearchOptions, debounceMs?: number) => Promise<SearchResponse | null>;
  preload: (term: string, options?: SearchOptions) => void;
};

const EMPTY_FILTERS = {
  category: "",
  tag: "",
  date: ""
};

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function SearchClient() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [availableFilters, setAvailableFilters] = useState<FilterMap>({});
  const [results, setResults] = useState<SearchResultData[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pagefind, setPagefind] = useState<PagefindModule | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPagefind() {
      try {
        const moduleUrl = `${basePath}/pagefind/pagefind.js`;
        const loaded = (await import(/* webpackIgnore: true */ moduleUrl)) as PagefindModule;

        await loaded.options({ bundlePath: `${basePath}/pagefind/` });
        await loaded.init();

        const filterData = await loaded.filters();

        if (!isMounted) {
          return;
        }

        setPagefind(loaded);
        setAvailableFilters(filterData);
        setIsReady(true);
      } catch {
        if (!isMounted) {
          return;
        }

        setErrorMessage("搜索索引当前不可用。请先运行一次构建，再预览静态站点。");
      }
    }

    void loadPagefind();

    return () => {
      isMounted = false;
    };
  }, []);

  const activeFilters = useMemo(() => {
    const nextFilters: Record<string, string> = {};

    if (filters.category) {
      nextFilters.category = filters.category;
    }

    if (filters.tag) {
      nextFilters.tag = filters.tag;
    }

    if (filters.date) {
      nextFilters.date = filters.date;
    }

    return nextFilters;
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    async function runSearch() {
      if (!pagefind || !isReady) {
        return;
      }

      const trimmedQuery = query.trim();

      if (!trimmedQuery) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      setErrorMessage(null);
      pagefind.preload(trimmedQuery, { filters: activeFilters });

      try {
        const response = await pagefind.debouncedSearch(trimmedQuery, { filters: activeFilters }, 200);

        if (!response || cancelled) {
          return;
        }

        const loadedResults = await Promise.all(response.results.map((result) => result.data()));

        if (!cancelled) {
          setResults(loadedResults);
        }
      } catch {
        if (!cancelled) {
          setErrorMessage("搜索执行失败，请稍后重试。");
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }

    void runSearch();

    return () => {
      cancelled = true;
    };
  }, [activeFilters, isReady, pagefind, query]);

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-[var(--line)] bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
        <label className="block">
          <span className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">Keyword Search</span>
          <input
            className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-900 outline-none transition focus:border-amber-400 focus:bg-white"
            placeholder="输入关键词，例如 Codex、GitHub Actions、投资简报"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <FilterSelect
            label="分类"
            options={availableFilters.category}
            value={filters.category}
            onChange={(value) => setFilters((current) => ({ ...current, category: value }))}
          />
          <FilterSelect
            label="标签"
            options={availableFilters.tag}
            value={filters.tag}
            onChange={(value) => setFilters((current) => ({ ...current, tag: value }))}
          />
          <FilterSelect
            label="日期"
            options={availableFilters.date}
            value={filters.date}
            onChange={(value) => setFilters((current) => ({ ...current, date: value }))}
          />
        </div>
      </div>

      {errorMessage ? <EmptyState title="搜索尚未就绪" body={errorMessage} /> : null}

      {!errorMessage && !query.trim() ? (
        <EmptyState
          title="开始搜索"
          body="输入关键词后即可在所有文章正文与元数据中检索，并按分类、标签、日期进一步筛选。"
        />
      ) : null}

      {!errorMessage && query.trim() && isSearching ? (
        <EmptyState title="正在搜索" body="正在载入匹配结果，请稍候。" />
      ) : null}

      {!errorMessage && query.trim() && !isSearching && results.length === 0 ? (
        <EmptyState title="没有找到结果" body="试试更短的关键词，或者调整分类、标签、日期筛选条件。" />
      ) : null}

      {!errorMessage && results.length > 0 ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-500">找到 {results.length} 条结果</p>
          {results.map((result) => (
            <article
              key={result.url}
              className="rounded-[1.5rem] border border-[var(--line)] bg-white/85 p-6 shadow-[0_14px_40px_rgba(15,23,42,0.05)]"
            >
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                {result.meta.date ? <span>{result.meta.date}</span> : null}
                {result.meta.category ? (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-950">{result.meta.category}</span>
                ) : null}
              </div>

              <h2 className="mt-3 text-2xl font-semibold text-slate-950">
                <Link className="transition hover:text-[var(--accent-strong)]" href={result.url}>
                  {result.meta.title ?? result.url}
                </Link>
              </h2>

              {result.meta.summary ? <p className="mt-3 text-sm leading-7 text-slate-700">{result.meta.summary}</p> : null}

              {result.meta.tags ? (
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                  {result.meta.tags.split(",").map((tag) => (
                    <span key={tag} className="rounded-full border border-slate-200 px-3 py-1">
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              ) : null}

              <div
                className="mt-4 text-sm leading-7 text-slate-600 [&_mark]:rounded [&_mark]:bg-amber-200 [&_mark]:px-1"
                dangerouslySetInnerHTML={{ __html: result.excerpt }}
              />
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}

type FilterSelectProps = {
  label: string;
  options?: Record<string, number>;
  value: string;
  onChange: (value: string) => void;
};

function FilterSelect({ label, options, value, onChange }: FilterSelectProps) {
  const normalizedOptions = Object.entries(options ?? {}).sort(([left], [right]) => right.localeCompare(left, "zh-CN"));

  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <select
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">全部{label}</option>
        {normalizedOptions.map(([option, count]) => (
          <option key={option} value={option}>
            {option} ({count})
          </option>
        ))}
      </select>
    </label>
  );
}
