# codex-knowledge-site

一个基于 Next.js App Router 构建的静态知识库网站，用于沉淀每天由 Codex 生成的 GitHub 知识内容，包括后续的归档、分类、标签与全文搜索能力。

## 当前功能

- 首页展示最新文章、分类入口、标签入口、最近更新时间
- 文章详情页支持 Markdown 渲染、上一篇/下一篇导航
- 日期归档支持按年、月、日浏览
- 分类页与标签页支持静态生成
- Pagefind 纯静态全文搜索，支持分类、标签、日期筛选
- GitHub 简报自动导入流程，支持收件箱式导入
- `new-post` 自动生成标准文章文件
- `validate-content` 校验 frontmatter、路径日期、slug 重复和正文内容

## 技术栈

- Next.js
- TypeScript
- Tailwind CSS
- ESLint

## 目录结构

```text
app/
components/
content/
lib/
scripts/
```

## 本地开发

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:3000`。

## 自动新建文章

```bash
npm run new-post
```

运行后会交互式输入：

- `title`
- `category`
- `tags`
- `summary`
- `source`

脚本会自动：

- 使用当天日期创建 `content/YYYY/MM/DD/`
- 按标题生成安全文件名
- 如果文件名重复则自动追加序号
- 写入标准 frontmatter
- 生成正文占位内容

## GitHub 简报自动导入

如果你有一篇由 Codex 生成的 GitHub 简报 Markdown 原稿，只需要把它放到：

```text
briefs/inbox/
```

然后运行以下任一命令：

```bash
npm run sync-briefs
npm run dev
npm run build
```

系统会自动：

- 扫描 `briefs/inbox/*.md`
- 尝试读取 frontmatter；如果没有 frontmatter，则自动推断标题、日期、摘要
- 生成标准文章文件到 `content/YYYY/MM/DD/`
- 默认归类为 `投资简报`
- 默认标签为 `Codex`、`GitHub`、`Investment Brief`
- 默认来源为 `Codex`
- 导入完成后把原始文件移动到 `briefs/processed/`

说明：

- 今天这篇 “GitHub 开源项目每日热点投资简报” 已经在网站内容目录中
- 目标文件固定写入为 `github_hot_investment_brief_YYYY-MM-DD.md`
- 如果当天简报已存在，导入脚本会自动跳过重复文件

## 内容校验

```bash
npm run validate-content
```

校验范围为 `content/YYYY/MM/DD/*.md`，适合在本地提交前或 CI 中执行。

## 构建

```bash
npm run build
```

构建完成后，`out/pagefind/` 下会自动生成搜索索引，适合直接部署到 Vercel 或其他静态托管环境。

## GitHub Pages 部署

项目已经内置 GitHub Pages 自动部署工作流：

- 工作流文件位于 `.github/workflows/deploy-pages.yml`
- 每次 push 到 `main` 分支后会自动构建并发布
- 构建产物为 `out/`
- Pagefind 搜索索引会随 `out/pagefind/` 一起发布

首次启用时，请在 GitHub 仓库设置中完成：

1. 打开 `Settings > Pages`
2. 在 `Build and deployment` 中选择 `GitHub Actions`
3. 确认默认分支为 `main`

关于 `basePath`：

- 本地开发和普通静态构建默认不加前缀
- 如果仓库名是 `<username>.github.io`，工作流会自动使用根路径发布
- 如果仓库名是普通项目仓库，工作流会自动使用 `/<repository-name>` 作为发布前缀
- 搜索页也会同步使用 `NEXT_PUBLIC_BASE_PATH`，确保 `/pagefind/` 资源可以正常加载

如果你的 GitHub Pages 访问地址类似：

```text
https://<username>.github.io/<repository-name>/
```

这套配置会自动适配 `<repository-name>` 这一层路径，无需手动改代码。

如果你的仓库就是：

```text
https://<username>.github.io/
```

这套配置也会自动使用根路径，无需再额外设置 `basePath`。

## 搜索开发说明

- `/search` 使用 Pagefind 的纯前端搜索 API，不依赖数据库，也不依赖服务端接口。
- `npm run dev` 时不会自动生成 Pagefind 索引，所以搜索页会提示需要先构建。
- 想本地验证真实搜索效果时，先运行 `npm run build`，再用静态文件方式预览 `out/` 目录。
- 例如可以在本地用任意静态文件服务器打开 `out/`，这样 `/pagefind/pagefind.js` 和索引文件都能被正常加载。

## 常用工作流

1. 导入 GitHub 简报：把 Markdown 放进 `briefs/inbox/`
2. 新增普通文章：运行 `npm run new-post`
3. 检查内容：运行 `npm run validate-content`
4. 本地预览：运行 `npm run dev`
5. 构建发布：运行 `npm run build`

## 后续扩展方向

- 增加更细粒度的搜索筛选和高亮体验
- 生成更完整的内容索引与统计页
- 接入 AI 问答层，基于现有 Markdown 内容做检索增强
- 增加编辑规范模板和批量导入脚本
