"use client";

import { useState } from "react";
import Link from "next/link";
import { chapters, partsMeta, type TopicChapter } from "@/data/curriculum";
import { Tex } from "@/components/math/Tex";
import { Reveal } from "@/components/ui/Reveal";
import { useMasteredSlugs } from "@/components/ui/ProgressStore";

export function RoadmapSection() {
  const [partFilter, setPartFilter] = useState<"ALL" | "I" | "II" | "III">("ALL");
  const mastered = useMasteredSlugs();

  const visibleParts =
    partFilter === "ALL" ? partsMeta : partsMeta.filter((p) => p.part === partFilter);

  return (
    <section id="lo-trinh" className="scroll-mt-20 border-t border-line py-20">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">00 · Lộ trình toàn diện</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                3 phần · 9 mắt xích từ Hệ phương trình đến SVD &amp; AI
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Mỗi chủ đề đều có Phòng Lab tương tác riêng, công thức KaTeX chạm để đọc bản chất, câu hỏi “Tại sao?”, 2
                ví dụ giải chi tiết, ứng dụng Machine Learning và 4 bài tập phân bậc.
              </p>
            </div>

            <div className="inline-flex self-start rounded-full border border-line bg-paper-2 p-1 text-xs">
              {(
                [
                  { id: "ALL", label: "Tất cả (9)" },
                  { id: "I", label: "Phần I" },
                  { id: "II", label: "Phần II" },
                  { id: "III", label: "Phần III" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPartFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 font-medium transition-all duration-200 ${
                    partFilter === tab.id ? "bg-surface text-ink shadow-2xs" : "text-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-12 space-y-14">
          {visibleParts.map((pm) => {
            const list = chapters.filter((c) => c.part === pm.part);
            return (
              <div key={pm.part}>
                <Reveal>
                  <div className="mb-5 flex flex-col gap-1 border-b border-line pb-4 sm:flex-row sm:items-baseline sm:justify-between">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm font-semibold text-accent">Phần {pm.part}</span>
                      <h3 className="text-xl font-semibold tracking-tight text-ink">{pm.title}</h3>
                    </div>
                    <p className="text-sm text-muted">{pm.blurb}</p>
                  </div>
                </Reveal>

                {/* Balanced 3-column grid (3 chapters per part -> zero orphan cards!) */}
                <div className="grid gap-5 md:grid-cols-3">
                  {list.map((ch, idx) => (
                    <Reveal key={ch.slug} delay={idx * 65}>
                      <TopicCard ch={ch} done={mastered.includes(ch.slug)} />
                    </Reveal>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TopicCard({ ch, done }: { ch: TopicChapter; done: boolean }) {
  return (
    <Link
      href={`/topic/${ch.slug}`}
      className="group flex h-full flex-col justify-between rounded-3xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_24px_55px_-30px_rgba(43,89,255,0.4)]"
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-accent">CHỦ ĐỀ {ch.number}</span>
          {done ? (
            <span className="rounded-full bg-green/12 px-2.5 py-0.5 font-semibold text-green">✓ Đã học</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-0.5 font-mono text-[10.5px] text-ink-2">
              <span className="live-dot" /> Lab {ch.number}
            </span>
          )}
        </div>

        <h4 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
          {ch.title}
        </h4>
        <p className="mt-1 font-mono text-[11px] text-muted">{ch.tags}</p>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-2">{ch.summary}</p>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-line pt-3.5">
        <div className="overflow-x-auto rounded-xl bg-paper-2/75 px-3 py-2 text-center text-xs">
          <Tex>{ch.keyFormula}</Tex>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate text-[11.5px] text-muted" title={ch.mlHook}>
            <strong className="text-purple">ML:</strong> {ch.mlHook}
          </span>
          <span className="arrow-link shrink-0 font-semibold text-accent">
            Học <span className="arrow">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
