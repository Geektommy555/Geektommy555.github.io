import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

type BriefFrontmatter = {
  title?: string;
  date?: string;
  category?: string;
  tags?: string[];
  source?: string;
  summary?: string;
};

type NormalizedBrief = {
  title: string;
  date: string;
  category: string;
  tags: string[];
  source: string;
  summary: string;
  body: string;
};

const INBOX_DIR = path.join(process.cwd(), "briefs", "inbox");
const PROCESSED_DIR = path.join(process.cwd(), "briefs", "processed");
const CONTENT_DIR = path.join(process.cwd(), "content");
const DEFAULT_TITLE = "GitHub 开源项目每日热点投资简报";
const DEFAULT_CATEGORY = "投资简报";
const DEFAULT_TAGS = ["Codex", "GitHub", "Investment Brief"];
const DEFAULT_SOURCE = "Codex";

function main() {
  fs.mkdirSync(INBOX_DIR, { recursive: true });
  fs.mkdirSync(PROCESSED_DIR, { recursive: true });

  const inboxFiles = fs
    .readdirSync(INBOX_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(INBOX_DIR, entry.name))
    .sort();

  if (inboxFiles.length === 0) {
    process.stdout.write("未发现待导入的 GitHub 简报。\n");
    return;
  }

  const imported: string[] = [];
  const skipped: string[] = [];

  for (const filePath of inboxFiles) {
    const raw = fs.readFileSync(filePath, "utf8");
    const normalized = normalizeBrief(filePath, raw);
    const destination = getDestinationPath(normalized);

    fs.mkdirSync(path.dirname(destination), { recursive: true });

    if (fs.existsSync(destination)) {
      skipped.push(`${path.basename(filePath)} -> ${path.relative(process.cwd(), destination)}（已存在）`);
      archiveSourceFile(filePath);
      continue;
    }

    fs.writeFileSync(destination, buildContentFile(normalized), "utf8");
    archiveSourceFile(filePath);
    imported.push(path.relative(process.cwd(), destination));
  }

  if (imported.length > 0) {
    process.stdout.write(`已导入 ${imported.length} 篇 GitHub 简报：\n`);
    for (const file of imported) {
      process.stdout.write(`- ${file}\n`);
    }
  }

  if (skipped.length > 0) {
    process.stdout.write(`跳过 ${skipped.length} 篇重复简报：\n`);
    for (const file of skipped) {
      process.stdout.write(`- ${file}\n`);
    }
  }
}

function normalizeBrief(filePath: string, raw: string): NormalizedBrief {
  const { data, content } = matter(raw);
  const frontmatter = toFrontmatter(data);
  const title = pickTitle(frontmatter, content);
  const date = pickDate(frontmatter, title, filePath);
  const category = pickString(frontmatter.category, DEFAULT_CATEGORY);
  const tags = pickTags(frontmatter.tags);
  const source = pickString(frontmatter.source, DEFAULT_SOURCE);
  const summary = pickSummary(frontmatter.summary, content);
  const body = ensureBody(content, title);

  return {
    title,
    date,
    category,
    tags,
    source,
    summary,
    body
  };
}

function toFrontmatter(value: unknown): BriefFrontmatter {
  if (typeof value !== "object" || value === null) {
    return {};
  }

  return value as BriefFrontmatter;
}

function pickTitle(frontmatter: BriefFrontmatter, content: string): string {
  if (typeof frontmatter.title === "string" && frontmatter.title.trim()) {
    return frontmatter.title.trim();
  }

  const headingMatch = content.match(/^#\s+(.+)$/m);

  if (!headingMatch) {
    return DEFAULT_TITLE;
  }

  return cleanHeadingText(headingMatch[1]);
}

function pickDate(frontmatter: BriefFrontmatter, title: string, filePath: string): string {
  if (typeof frontmatter.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(frontmatter.date)) {
    return frontmatter.date;
  }

  const sources = [title, path.basename(filePath)];

  for (const source of sources) {
    const match = source.match(/(20\d{2})[-_/](\d{2})[-_/](\d{2})/);

    if (match) {
      return `${match[1]}-${match[2]}-${match[3]}`;
    }
  }

  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function pickTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) {
    return DEFAULT_TAGS;
  }

  const normalized = tags
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return normalized.length > 0 ? normalized : DEFAULT_TAGS;
}

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function pickSummary(summary: unknown, content: string): string {
  if (typeof summary === "string" && summary.trim()) {
    return summary.trim();
  }

  const paragraphs = content
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => !item.startsWith("#"))
    .map(stripMarkdown)
    .filter(Boolean);

  return paragraphs[0] ?? "GitHub 开源项目每日热点投资简报。";
}

function ensureBody(content: string, title: string): string {
  const trimmed = content.trim();

  if (trimmed.length > 0) {
    return trimmed;
  }

  return `# ${title}\n\n请在这里填写正文内容。\n`;
}

function getDestinationPath(brief: NormalizedBrief): string {
  const [year, month, day] = brief.date.split("-");
  const fileName = `github_hot_investment_brief_${brief.date}.md`;

  return path.join(CONTENT_DIR, year, month, day, fileName);
}

function buildContentFile(brief: NormalizedBrief): string {
  const frontmatter = [
    "---",
    `title: "${escapeForDoubleQuotedYaml(brief.title)}"`,
    `date: "${brief.date}"`,
    `category: "${escapeForDoubleQuotedYaml(brief.category)}"`,
    `tags: [${brief.tags.map((tag) => `"${escapeForDoubleQuotedYaml(tag)}"`).join(", ")}]`,
    `source: "${escapeForDoubleQuotedYaml(brief.source)}"`,
    `summary: "${escapeForDoubleQuotedYaml(brief.summary)}"`,
    "---"
  ].join("\n");

  return `${frontmatter}\n\n${brief.body.trim()}\n`;
}

function archiveSourceFile(filePath: string) {
  const targetPath = path.join(PROCESSED_DIR, path.basename(filePath));
  const uniqueTargetPath = createUniqueArchivePath(targetPath);

  fs.renameSync(filePath, uniqueTargetPath);
}

function createUniqueArchivePath(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    return filePath;
  }

  const ext = path.extname(filePath);
  const base = filePath.slice(0, -ext.length);
  let counter = 2;

  while (true) {
    const candidate = `${base}-${counter}${ext}`;

    if (!fs.existsSync(candidate)) {
      return candidate;
    }

    counter += 1;
  }
}

function cleanHeadingText(value: string): string {
  return stripMarkdown(value)
    .replace(/\|\s*报告日期\s*\d{4}-\d{2}-\d{2}.*/u, "")
    .trim() || DEFAULT_TITLE;
}

function stripMarkdown(value: string): string {
  return value
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .trim();
}

function escapeForDoubleQuotedYaml(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"");
}

main();
