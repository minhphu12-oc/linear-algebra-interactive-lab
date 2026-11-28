"use client";

import Link from "next/link";
import { chapters } from "@/data/curriculum";
import { useMasteredSlugs } from "@/components/ui/ProgressStore";

const SECTIONS = [
  { id: "ban-chat", num: "01", label: "Bản chất & Kiến thức" },
  { id: "cong-thuc", num: "02", label: "Công thức · Tại sao · Ví dụ" },
  { id: "lab", num: "03", label: "Phòng Lab tương tác" },
  { id: "ung-dung-ml", num: "04", label: "Ứng dụng Machine Learning" },
  { id: "bai-tap", num: "05", label: "Bài tập & Lời giải" },
  { id: "ghi-nho", num: "06", label: "Tóm tắt & Hoàn thành" },
];

export function TopicMobileStrip({ currentSlug }: { currentSlug: string }) {
  const mastered = useMasteredSlugs();

  return (
    <div className="mb-8 xl:hidden">
      <div className="no-scrollbar flex gap-2 overflow-x-auto py-1">
        {chapters.map((c) => {
          const active = c.slug === currentSlug;
          const done = mastered.includes(c.slug);
          return (
            <Link
              key={c.slug}
              href={`/topic/${c.slug}`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                active
                  ? "border-accent bg-accent text-white font-semibold"
                  : "border-line bg-surface text-ink-2 hover:border-ink/30 hover:text-ink"
              }`}
            >
              <span className={`font-mono text-[10.5px] ${active ? "text-white/85" : "text-accent"}`}>{c.number}</span>
              <span className="max-w-[150px] truncate">{c.title.split(",")[0]}</span>
              {done && <span className={active ? "text-white" : "text-green"}>✓</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function TopicSidebar({ currentSlug }: { currentSlug: string }) {
  const mastered = useMasteredSlugs();

  return (
    <aside className="hidden xl:block">
      <div className="sticky top-24 space-y-6 text-xs">
        <div>
          <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">
            Mục lục bài học
          </div>
          <ul className="space-y-1 border-l border-line pl-3">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex items-center gap-2 py-1 text-ink-2 transition-colors hover:text-accent"
                >
                  <span className="font-mono text-[10px] text-muted">{s.num}</span>
                  <span>{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-line pt-4">
          <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
            9 Chủ đề khóa học
          </div>
          <ul className="space-y-1">
            {chapters.map((c) => {
              const active = c.slug === currentSlug;
              const done = mastered.includes(c.slug);
              return (
                <li key={c.slug}>
                  <Link
                    href={`/topic/${c.slug}`}
                    className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 transition-colors ${
                      active
                        ? "bg-accent-soft font-semibold text-accent"
                        : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                    }`}
                  >
                    <span className="truncate">
                      <span className="mr-1.5 font-mono text-[10px] opacity-65">{c.number}</span>
                      {c.title.split(",")[0]}
                    </span>
                    {done && <span className="shrink-0 text-[11px] text-green">✓</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}
