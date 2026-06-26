import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const REQUIRED_FIELDS = ["title", "date", "category", "tags", "source", "summary"] as const;

type ValidationIssue = {
  filePath: string;
  reason: string;
};

type FrontmatterRecord = Record<string, unknown>;

function main() {
  const contentRoot = path.join(process.cwd(), "content");
  const markdownFiles = getMarkdownFiles(contentRoot);
  const issues: ValidationIssue[] = [];
  const slugMap = new Map<string, string[]>();

  for (const filePath of markdownFiles) {
    const relativePath = path.relative(process.cwd(), filePath);
    const slug = path.basename(filePath, ".md");
    const raw = fs.readFileSync(filePath, "utf8");

    slugMap.set(slug, [...(slugMap.get(slug) ?? []), relativePath]);

    validateFile(filePath, raw, issues);
  }

  for (const [slug, files] of slugMap.entries()) {
    if (files.length > 1) {
      for (const filePath of files) {
        issues.push({
          filePath,
          reason: `Duplicate slug "${slug}". Conflicts with: ${files.filter((item) => item !== filePath).join(", ")}`
        });
      }
    }
  }

  if (issues.length > 0) {
    process.stderr.write(`内容校验失败，共发现 ${issues.length} 个问题：\n\n`);

    for (const issue of issues) {
      process.stderr.write(`- ${issue.filePath}\n  原因：${issue.reason}\n`);
    }

    process.exitCode = 1;
    return;
  }

  process.stdout.write(`内容校验通过，共检查 ${markdownFiles.length} 篇文章。\n`);
}

function validateFile(filePath: string, raw: string, issues: ValidationIssue[]) {
  const relativePath = path.relative(process.cwd(), filePath);

  if (!hasFrontmatter(raw)) {
    issues.push({
      filePath: relativePath,
      reason: "Missing frontmatter block."
    });
    return;
  }

  const { data, content } = matter(raw);
  const frontmatter = toRecord(data);

  if (!frontmatter) {
    issues.push({
      filePath: relativePath,
      reason: "Frontmatter must be a valid object."
    });
    return;
  }

  for (const field of REQUIRED_FIELDS) {
    if (frontmatter[field] === undefined) {
      issues.push({
        filePath: relativePath,
        reason: `Missing required frontmatter field "${field}".`
      });
    }
  }

  validateStringField(frontmatter.title, "title", relativePath, issues);
  validateStringField(frontmatter.summary, "summary", relativePath, issues);
  validateStringField(frontmatter.category, "category", relativePath, issues);
  validateStringField(frontmatter.source, "source", relativePath, issues);

  if (typeof frontmatter.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(frontmatter.date)) {
    issues.push({
      filePath: relativePath,
      reason: 'Frontmatter field "date" must use YYYY-MM-DD format.'
    });
  } else {
    const pathDate = getPathDate(filePath);

    if (!pathDate) {
      issues.push({
        filePath: relativePath,
        reason: "File path must match content/YYYY/MM/DD/*.md."
      });
    } else if (frontmatter.date !== pathDate) {
      issues.push({
        filePath: relativePath,
        reason: `Frontmatter date "${frontmatter.date}" does not match path date "${pathDate}".`
      });
    }
  }

  if (!Array.isArray(frontmatter.tags)) {
    issues.push({
      filePath: relativePath,
      reason: 'Frontmatter field "tags" must be an array.'
    });
  } else if (
    frontmatter.tags.length === 0 ||
    frontmatter.tags.some((tag) => typeof tag !== "string" || tag.trim().length === 0)
  ) {
    issues.push({
      filePath: relativePath,
      reason: 'Frontmatter field "tags" must be a non-empty string array.'
    });
  }

  if (content.trim().length === 0) {
    issues.push({
      filePath: relativePath,
      reason: "Markdown body must not be empty."
    });
  }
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

function hasFrontmatter(raw: string): boolean {
  return raw.startsWith("---\n") || raw.startsWith("---\r\n");
}

function toRecord(value: unknown): FrontmatterRecord | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  return value as FrontmatterRecord;
}

function validateStringField(
  value: unknown,
  fieldName: string,
  filePath: string,
  issues: ValidationIssue[]
) {
  if (typeof value !== "string" || value.trim().length === 0) {
    issues.push({
      filePath,
      reason: `Frontmatter field "${fieldName}" must be a non-empty string.`
    });
  }
}

function getPathDate(filePath: string): string | null {
  const relativeToContent = path.relative(path.join(process.cwd(), "content"), filePath);
  const segments = relativeToContent.split(path.sep);

  if (segments.length !== 4) {
    return null;
  }

  const [year, month, day, fileName] = segments;

  if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month) || !/^\d{2}$/.test(day) || !fileName.endsWith(".md")) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

main();
