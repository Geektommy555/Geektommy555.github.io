import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "7月黑客松 | AdventureX 2026 项目投资人视角精选报告",
  description: "0726 黑客松项目投资人视角精选报告"
};

export default function JulyHackathonPage() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const reportUrl = `${basePath}/july-hackathon/investor_web_report.html`;

  return (
    <section className="space-y-6">
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-strong)]">
          July Hackathon
        </p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-950 sm:text-4xl">
              0726 黑客松项目投资人视角精选报告
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
              基于现场照片、视频关键帧和项目库整理的 AdventureX 2026 项目梳理与投资判断。
            </p>
          </div>
          <a
            className="inline-flex w-fit rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            href={reportUrl}
          >
            打开完整报告
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-white shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <iframe
          className="h-[calc(100vh-180px)] min-h-[720px] w-full"
          src={reportUrl}
          title="0726 黑客松项目投资人视角精选报告"
        />
      </div>
    </section>
  );
}
