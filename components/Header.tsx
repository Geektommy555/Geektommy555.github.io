import Link from "next/link";

const navItems = [
  { label: "首页", href: "/" },
  { label: "7月黑客松", href: "/july-hackathon" },
  { label: "归档", href: "/archive" },
  { label: "分类", href: "/categories" },
  { label: "标签", href: "/tags" },
  { label: "搜索", href: "/search" }
];

export function Header() {
  return (
    <header className="sticky top-0 z-10 pt-6">
      <div className="flex flex-col gap-4 rounded-[1.5rem] border border-[var(--line)] bg-white/85 px-5 py-4 shadow-[0_20px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="block">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">codex-knowledge-site</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">GitHub 开源项目每日热点投资简报</p>
        </Link>

        <nav aria-label="Primary">
          <ul className="flex flex-wrap items-center gap-2 text-sm text-slate-700 sm:justify-end">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  className="inline-flex rounded-full px-4 py-2 transition hover:bg-amber-100 hover:text-slate-950"
                  href={item.href}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
