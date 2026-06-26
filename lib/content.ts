import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import {
  buildDateString,
  compareDateStringsDesc,
  compareYearStringsDesc,
  normalizeArchiveDate
} from "@/lib/date";

const REQUIRED_FRONTMATTER_FIELDS = ["title", "date", "category", "tags", "source", "summary"] as const;

type RequiredFrontmatterField = (typeof REQUIRED_FRONTMATTER_FIELDS)[number];

export type PostFrontmatter = {
  title: string;
  date: string;
  category: string;
  tags: string[];
  source: string;
  summary: string;
};

export type Post = PostFrontmatter & {
  slug: string;
  fullSlug: string;
  urlPath: string;
  year: string;
  month: string;
  day: string;
  filePath: string;
  content: string;
};

export type PostWithHtml = Post & {
  html: string;
};

export type PostNavigation = {
  previousPost: Post | null;
  nextPost: Post | null;
};

export type ArchiveYearSummary = {
  year: string;
  count: number;
  latestDate: string;
};

export type ArchiveMonthSummary = {
  year: string;
  month: string;
  count: number;
  latestDate: string;
};

export type ArchiveDaySummary = {
  year: string;
  month: string;
  day: string;
  date: string;
  count: number;
};

export type ArchiveDateNavigation = {
  previousDate: ArchiveDaySummary | null;
  nextDate: ArchiveDaySummary | null;
};

export type CategorySummary = {
  name: string;
  count: number;
};

export type TagSummary = {
  name: string;
  count: number;
};

type ContentDirectoryParts = {
  year: string;
  month: string;
  day: string;
};

export class ContentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentValidationError";
  }
}

export function getContentRoot(): string {
  return path.join(process.cwd(), "content");
}

export function getAllPosts(): Post[] {
  const markdownFiles = getMarkdownFiles(getContentRoot());

  return markdownFiles
    .map((filePath) => parsePostFile(filePath))
    .sort((left, right) => right.date.localeCompare(left.date) || right.fullSlug.localeCompare(left.fullSlug));
}

export async function getPostBySlug(slug: string | string[]): Promise<PostWithHtml> {
  return enrichPostWithHtml(resolvePostBySlug(slug));
}

export function getLatestPosts(limit: number): Post[] {
  return getAllPosts().slice(0, limit);
}

export function getPostsByDate(year: string, month?: string, day?: string): Post[] {
  const normalized = normalizeArchiveDate(year, month, day);

  return getAllPosts().filter((post) => {
    if (post.year !== normalized.year) {
      return false;
    }

    if (normalized.month && post.month !== normalized.month) {
      return false;
    }

    if (normalized.day && post.day !== normalized.day) {
      return false;
    }

    return true;
  });
}

export function getAllTags(): string[] {
  return Array.from(new Set(getAllPosts().flatMap((post) => post.tags))).sort((left, right) =>
    left.localeCompare(right, "zh-CN")
  );
}

export function getAllCategories(): string[] {
  return Array.from(new Set(getAllPosts().map((post) => post.category))).sort((left, right) =>
    left.localeCompare(right, "zh-CN")
  );
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((post) => post.tags.some((item) => item.toLowerCase() === tag.toLowerCase()));
}

export function getPostsByCategory(category: string): Post[] {
  return getAllPosts().filter((post) => post.category.toLowerCase() === category.toLowerCase());
}

export function getCategorySummaries(): CategorySummary[] {
  const counts = new Map<string, number>();

  for (const post of getAllPosts()) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => left.name.localeCompare(right.name, "zh-CN"));
}

export function getTagSummaries(): TagSummary[] {
  const counts = new Map<string, number>();

  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => left.name.localeCompare(right.name, "zh-CN"));
}

export function getArchiveYears(): ArchiveYearSummary[] {
  const summaryMap = new Map<string, ArchiveYearSummary>();

  for (const post of getAllPosts()) {
    const existing = summaryMap.get(post.year);

    if (existing) {
      existing.count += 1;
      existing.latestDate = existing.latestDate > post.date ? existing.latestDate : post.date;
      continue;
    }

    summaryMap.set(post.year, {
      year: post.year,
      count: 1,
      latestDate: post.date
    });
  }

  return Array.from(summaryMap.values()).sort((left, right) => compareYearStringsDesc(left.year, right.year));
}

export function getArchiveMonths(year: string): ArchiveMonthSummary[] {
  const posts = getPostsByDate(year);
  const summaryMap = new Map<string, ArchiveMonthSummary>();

  for (const post of posts) {
    const key = `${post.year}-${post.month}`;
    const existing = summaryMap.get(key);

    if (existing) {
      existing.count += 1;
      existing.latestDate = existing.latestDate > post.date ? existing.latestDate : post.date;
      continue;
    }

    summaryMap.set(key, {
      year: post.year,
      month: post.month,
      count: 1,
      latestDate: post.date
    });
  }

  return Array.from(summaryMap.values()).sort((left, right) =>
    compareDateStringsDesc(`${left.year}-${left.month}`, `${right.year}-${right.month}`)
  );
}

export function getAllArchiveMonths(): ArchiveMonthSummary[] {
  return getArchiveYears().flatMap((year) => getArchiveMonths(year.year));
}

export function getArchiveDays(year: string, month: string): ArchiveDaySummary[] {
  const posts = getPostsByDate(year, month);
  const summaryMap = new Map<string, ArchiveDaySummary>();

  for (const post of posts) {
    const date = buildDateString(post.year, post.month, post.day);
    const existing = summaryMap.get(date);

    if (existing) {
      existing.count += 1;
      continue;
    }

    summaryMap.set(date, {
      year: post.year,
      month: post.month,
      day: post.day,
      date,
      count: 1
    });
  }

  return Array.from(summaryMap.values()).sort((left, right) => compareDateStringsDesc(left.date, right.date));
}

export function getAllArchiveDays(): ArchiveDaySummary[] {
  return getAllArchiveMonths().flatMap((month) => getArchiveDays(month.year, month.month));
}

export function getArchiveDateNavigation(year: string, month: string, day: string): ArchiveDateNavigation {
  const allDates = getAllArchiveDates();
  const targetDate = buildDateString(year, month, day);
  const currentIndex = allDates.findIndex((item) => item.date === targetDate);

  if (currentIndex === -1) {
    return {
      previousDate: null,
      nextDate: null
    };
  }

  return {
    previousDate: allDates[currentIndex + 1] ?? null,
    nextDate: allDates[currentIndex - 1] ?? null
  };
}

export function getPostNavigation(slug: string | string[]): PostNavigation {
  const posts = getAllPosts();
  const targetPost = resolvePostBySlug(slug);
  const currentIndex = posts.findIndex((post) => post.fullSlug === targetPost.fullSlug);

  return {
    previousPost: posts[currentIndex + 1] ?? null,
    nextPost: posts[currentIndex - 1] ?? null
  };
}

export async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const result = await remark().use(remarkGfm).use(remarkHtml, { sanitize: false }).process(markdown);

  return String(result);
}

async function enrichPostWithHtml(post: Post): Promise<PostWithHtml> {
  return {
    ...post,
    html: await renderMarkdownToHtml(post.content)
  };
}

function getMarkdownFiles(directoryPath: string): string[] {
  if (!fs.existsSync(directoryPath)) {
    return [];
  }

  return fs.readdirSync(directoryPath, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      return getMarkdownFiles(fullPath);
    }

    return entry.isFile() && fullPath.endsWith(".md") ? [fullPath] : [];
  });
}

function parsePostFile(filePath: string): Post {
  const rawFile = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(rawFile);
  const dateParts = extractDatePartsFromFilePath(filePath);
  const frontmatter = validateFrontmatter(data, filePath);
  const slug = path.basename(filePath, ".md");
  const fullSlug = `${dateParts.year}/${dateParts.month}/${dateParts.day}/${slug}`;

  if (frontmatter.date !== `${dateParts.year}-${dateParts.month}-${dateParts.day}`) {
    throw new ContentValidationError(
      `Date mismatch in "${filePath}". Frontmatter date "${frontmatter.date}" must match folder path ` +
        `"${dateParts.year}-${dateParts.month}-${dateParts.day}".`
    );
  }

  return {
    ...frontmatter,
    slug,
    fullSlug,
    urlPath: `/docs/${fullSlug}`,
    year: dateParts.year,
    month: dateParts.month,
    day: dateParts.day,
    filePath,
    content: content.trim()
  };
}

function resolvePostBySlug(slug: string | string[]): Post {
  const normalizedSlug = normalizeSlugInput(slug);
  const matchedPosts = getAllPosts().filter((post) => post.fullSlug === normalizedSlug || post.slug === normalizedSlug);

  if (matchedPosts.length === 0) {
    throw new ContentValidationError(`Post not found for slug "${normalizedSlug}".`);
  }

  if (matchedPosts.length > 1) {
    throw new ContentValidationError(
      `Slug "${normalizedSlug}" is ambiguous. Use the full slug in the format YYYY/MM/DD/slug.`
    );
  }

  return matchedPosts[0];
}

function extractDatePartsFromFilePath(filePath: string): ContentDirectoryParts {
  const relativePath = path.relative(getContentRoot(), filePath);
  const segments = relativePath.split(path.sep);

  if (segments.length !== 4) {
    throw new ContentValidationError(
      `Invalid content path "${relativePath}". Expected format: content/YYYY/MM/DD/file.md.`
    );
  }

  const [year, month, day, fileName] = segments;

  if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month) || !/^\d{2}$/.test(day) || !fileName.endsWith(".md")) {
    throw new ContentValidationError(
      `Invalid content path "${relativePath}". Expected format: content/YYYY/MM/DD/file.md.`
    );
  }

  return { year, month, day };
}

function validateFrontmatter(data: unknown, filePath: string): PostFrontmatter {
  if (!isRecord(data)) {
    throw new ContentValidationError(`Invalid frontmatter in "${filePath}". Expected a frontmatter object.`);
  }

  const missingFields = REQUIRED_FRONTMATTER_FIELDS.filter((field) => data[field] === undefined);

  if (missingFields.length > 0) {
    throw new ContentValidationError(
      `Missing required frontmatter field(s) in "${filePath}": ${missingFields.join(", ")}.`
    );
  }

  const frontmatter = {
    title: data.title,
    date: data.date,
    category: data.category,
    tags: data.tags,
    source: data.source,
    summary: data.summary
  };

  assertStringField(frontmatter.title, "title", filePath);
  assertStringField(frontmatter.date, "date", filePath);
  assertStringField(frontmatter.category, "category", filePath);
  assertStringField(frontmatter.source, "source", filePath);
  assertStringField(frontmatter.summary, "summary", filePath);
  assertStringArrayField(frontmatter.tags, "tags", filePath);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(frontmatter.date)) {
    throw new ContentValidationError(
      `Invalid frontmatter field "date" in "${filePath}". Expected format: YYYY-MM-DD.`
    );
  }

  return {
    title: frontmatter.title.trim(),
    date: frontmatter.date,
    category: frontmatter.category.trim(),
    tags: frontmatter.tags.map((tag) => tag.trim()),
    source: frontmatter.source.trim(),
    summary: frontmatter.summary.trim()
  };
}

function normalizeSlugInput(slug: string | string[]): string {
  return Array.isArray(slug) ? slug.join("/") : slug;
}

function getAllArchiveDates(): ArchiveDaySummary[] {
  const summaryMap = new Map<string, ArchiveDaySummary>();

  for (const post of getAllPosts()) {
    const date = buildDateString(post.year, post.month, post.day);

    if (summaryMap.has(date)) {
      summaryMap.get(date)!.count += 1;
      continue;
    }

    summaryMap.set(date, {
      year: post.year,
      month: post.month,
      day: post.day,
      date,
      count: 1
    });
  }

  return Array.from(summaryMap.values()).sort((left, right) => compareDateStringsDesc(left.date, right.date));
}

function assertStringField(value: unknown, field: RequiredFrontmatterField, filePath: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ContentValidationError(
      `Invalid frontmatter field "${field}" in "${filePath}". Expected a non-empty string.`
    );
  }
}

function assertStringArrayField(
  value: unknown,
  field: RequiredFrontmatterField,
  filePath: string
): asserts value is string[] {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== "string" || item.trim() === "")) {
    throw new ContentValidationError(
      `Invalid frontmatter field "${field}" in "${filePath}". Expected a non-empty string array.`
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
