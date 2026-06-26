import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type PostAnswers = {
  title: string;
  category: string;
  tags: string[];
  summary: string;
  source: string;
};

async function main() {
  const rl = createInterface({ input, output });

  try {
    const answers = await promptForPostAnswers(rl);
    const today = getTodayParts();
    const contentDirectory = path.join(
      process.cwd(),
      "content",
      today.year,
      today.month,
      today.day
    );

    fs.mkdirSync(contentDirectory, { recursive: true });

    const baseFileName = createSafeSlug(answers.title);
    const finalFileName = createUniqueFileName(contentDirectory, baseFileName);
    const filePath = path.join(contentDirectory, `${finalFileName}.md`);
    const fileContent = buildMarkdownTemplate(answers, today.date);

    fs.writeFileSync(filePath, fileContent, "utf8");

    output.write(`\n文章已创建：${path.relative(process.cwd(), filePath)}\n`);
  } finally {
    rl.close();
  }
}

async function promptForPostAnswers(rl: ReturnType<typeof createInterface>): Promise<PostAnswers> {
  const title = await promptRequired(rl, "title");
  const category = await promptRequired(rl, "category");
  const rawTags = await promptRequired(rl, "tags（多个标签请用逗号分隔）");
  const summary = await promptRequired(rl, "summary");
  const source = await promptRequired(rl, "source");

  return {
    title,
    category,
    tags: parseTags(rawTags),
    summary,
    source
  };
}

async function promptRequired(rl: ReturnType<typeof createInterface>, label: string): Promise<string> {
  while (true) {
    const answer = (await rl.question(`请输入 ${label}: `)).trim();

    if (answer) {
      return answer;
    }

    output.write(`${label} 不能为空，请重新输入。\n`);
  }
}

function parseTags(rawTags: string): string[] {
  const tags = rawTags
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (tags.length === 0) {
    throw new Error("At least one tag is required.");
  }

  return tags;
}

function getTodayParts() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return {
    year,
    month,
    day,
    date: `${year}-${month}-${day}`
  };
}

function createSafeSlug(title: string): string {
  const normalized = title.normalize("NFKD");
  const segments: string[] = [];

  for (const character of normalized) {
    if (/[a-zA-Z0-9]/.test(character)) {
      segments.push(character.toLowerCase());
      continue;
    }

    if (/[\u4E00-\u9FFF]/u.test(character)) {
      segments.push(`u${character.codePointAt(0)?.toString(16)}`);
      continue;
    }

    if (segments.at(-1) !== "-") {
      segments.push("-");
    }
  }

  const slug = segments.join("").replace(/-+/g, "-").replace(/^-|-$/g, "");

  return slug || `post-${Date.now()}`;
}

function createUniqueFileName(directory: string, baseFileName: string): string {
  let candidate = baseFileName;
  let counter = 2;

  while (fs.existsSync(path.join(directory, `${candidate}.md`))) {
    candidate = `${baseFileName}-${counter}`;
    counter += 1;
  }

  return candidate;
}

function buildMarkdownTemplate(answers: PostAnswers, date: string): string {
  const frontmatter = [
    "---",
    `title: "${escapeForDoubleQuotedYaml(answers.title)}"`,
    `date: "${date}"`,
    `category: "${escapeForDoubleQuotedYaml(answers.category)}"`,
    `tags: [${answers.tags.map((tag) => `"${escapeForDoubleQuotedYaml(tag)}"`).join(", ")}]`,
    `source: "${escapeForDoubleQuotedYaml(answers.source)}"`,
    `summary: "${escapeForDoubleQuotedYaml(answers.summary)}"`,
    "---"
  ].join("\n");

  return `${frontmatter}\n\n# ${answers.title}\n\n请在这里填写正文内容。\n`;
}

function escapeForDoubleQuotedYaml(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"");
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  process.stderr.write(`创建文章失败：${message}\n`);
  process.exitCode = 1;
});
