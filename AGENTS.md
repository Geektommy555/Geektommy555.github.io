# AGENTS.md

## 项目背景

这是一个资料检索型知识库网站，项目名为 `codex-knowledge-site`。

网站用于存放每天 Codex 生成的 GitHub 知识库内容。内容以 Markdown 文件形式保存在 GitHub 仓库中，网站需要支持同事在线浏览、按日期查看、按分类和标签筛选、按关键词全文搜索。

## 一期目标

先做成静态知识库网站，不接数据库，不做登录，不做后台。

核心功能：

1. 首页展示最新文章、分类入口、标签入口、最近更新时间。
2. 所有文章存放在 `content/YYYY/MM/DD/*.md`。
3. 每篇文章使用 frontmatter：
   - title
   - date
   - category
   - tags
   - source
   - summary
4. 文章详情页路径：
   - `/docs/YYYY/MM/DD/slug`
5. 日期归档页：
   - `/archive`
   - `/archive/YYYY`
   - `/archive/YYYY/MM`
   - `/archive/YYYY/MM/DD`
6. 分类页：
   - `/categories/[category]`
7. 标签页：
   - `/tags/[tag]`
8. 搜索页：
   - `/search`
9. 搜索使用 Pagefind。
10. 提供自动新建文章脚本：
   - `npm run new-post`
11. 提供内容校验脚本：
   - `npm run validate-content`

## 技术要求

1. 使用 Next.js App Router。
2. 使用 TypeScript。
3. 使用 Tailwind CSS。
4. 使用 Markdown + frontmatter 作为内容源。
5. 使用静态站方案，优先兼容 Vercel，其次兼容 GitHub Pages。
6. 代码要清晰、可维护，适合后续扩展数据库、AI 问答、权限系统。

## 代码规范

1. 核心内容读取逻辑放在 `lib/content.ts`。
2. 日期处理逻辑放在 `lib/date.ts`。
3. 通用组件放在 `components/`。
4. 页面只负责渲染，不要堆太多业务逻辑。
5. 所有函数尽量有明确 TypeScript 类型。
6. 每次修改后运行：
   - `npm run lint`
   - `npm run build`
7. 如果构建失败，必须修复后再完成任务。
8. 完成任务后，请总结：
   - 修改了哪些文件
   - 实现了哪些功能
   - 如何验证
   - 后续建议
