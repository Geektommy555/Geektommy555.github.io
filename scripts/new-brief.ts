import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type BriefAnswers = {
  title: string;
  category: string;
  tags: string[];
  summary: string;
  source: string;
};

const DEFAULT_TITLE = "GitHub 开源项目每日热点投资简报";
const DEFAULT_CATEGORY = "投资简报";
const DEFAULT_TAGS = ["Codex", "GitHub", "Investment Brief"];
const DEFAULT_SOURCE = "Codex";

async function main() {
  const rl = createInterface({ input, output });

  try {
    const today = getTodayParts();
    const answers = await promptForBriefAnswers(rl, today.date);
    const inboxDirectory = path.join(process.cwd(), "briefs", "inbox");

    fs.mkdirSync(inboxDirectory, { recursive: true });

    const baseFileName = `github-hot-investment-brief-${today.date}`;
    const finalFileName = createUniqueFileName(inboxDirectory, baseFileName);
    const filePath = path.join(inboxDirectory, `${finalFileName}.md`);
    const fileContent = buildMarkdownTemplate(answers, today.date);

    fs.writeFileSync(filePath, fileContent, "utf8");

    output.write(`\n简报模板已创建：${path.relative(process.cwd(), filePath)}\n`);
    output.write("填写正文后，运行 npm run publish-briefs 即可完成导入、校验和构建。\n");
  } finally {
    rl.close();
  }
}

async function promptForBriefAnswers(
  rl: ReturnType<typeof createInterface>,
  date: string
): Promise<BriefAnswers> {
  output.write(`准备创建 ${date} 的每日简报模板。\n`);

  const title = await promptWithDefault(rl, "title", `${DEFAULT_TITLE}（${date}）`);
  const category = await promptWithDefault(rl, "category", DEFAULT_CATEGORY);
  const rawTags = await promptWithDefault(rl, "tags（多个标签请用逗号分隔）", DEFAULT_TAGS.join(", "));
  const summary = await promptWithDefault(
    rl,
    "summary",
    `整理 ${date} GitHub 热点项目、投资线索与关键信号。`
  );
  const source = await promptWithDefault(rl, "source", DEFAULT_SOURCE);

  return {
    title,
    category,
    tags: parseTags(rawTags),
    summary,
    source
  };
}

async function promptWithDefault(
  rl: ReturnType<typeof createInterface>,
  label: string,
  defaultValue: string
): Promise<string> {
  const answer = (await rl.question(`请输入 ${label}（默认：${defaultValue}）: `)).trim();

  return answer || defaultValue;
}

function parseTags(rawTags: string): string[] {
  const tags = rawTags
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return tags.length > 0 ? tags : DEFAULT_TAGS;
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

function createUniqueFileName(directory: string, baseFileName: string): string {
  let candidate = baseFileName;
  let counter = 2;

  while (fs.existsSync(path.join(directory, `${candidate}.md`))) {
    candidate = `${baseFileName}-${counter}`;
    counter += 1;
  }

  return candidate;
}

function buildMarkdownTemplate(answers: BriefAnswers, date: string): string {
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

  return `${frontmatter}

# ${answers.title}

## 今日概览

请在这里补充今日 GitHub 热点项目与整体判断。

## 重点项目

### 1. 项目名称

- 项目链接：
- 核心看点：
- 投资相关性：

## 观察结论

请在这里补充结论、风险与后续跟踪点。
`;
}

function escapeForDoubleQuotedYaml(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"");
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  process.stderr.write(`创建简报模板失败：${message}\n`);
  process.exitCode = 1;
});
