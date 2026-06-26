import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "codex-knowledge-site",
  description: "GitHub 开源项目每日热点投资简报知识库"
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-10 sm:px-6 lg:px-8">
          <Header />
          <main className="flex-1 py-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
