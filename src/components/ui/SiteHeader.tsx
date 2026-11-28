"use client";

import Link from "next/link";
import { chapters } from "@/data/curriculum";
import { ThemeToggle } from "./ThemeToggle";
import { useMasteredSlugs } from "./ProgressStore";

export function SiteHeader() {
  const mastered = useMasteredSlugs();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/82 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight">
          <span
            aria-hidden="true"
            className="grid h-7.5 w-7.5 grid-cols-2 grid-rows-2 place-content-center gap-0.75 rounded-lg bg-ink p-1.5 transition-transform duration-500 group-hover:rotate-[-8deg]"
          >
            <i className="h-1.25 w-1.25 rounded-[1.5px] bg-paper" />
            <i className="h-1.25 w-1.25 rounded-[1.5px] bg-accent" />
            <i className="h-1.25 w-1.25 rounded-[1.5px] bg-coral" />
            <i className="h-1.25 w-1.25 rounded-[1.5px] bg-paper" />
          </span>
          <span>
            Đại số tuyến tính <span className="font-normal text-muted">· Interactive Lab</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-xs sm:text-sm">
          <Link
            href="/#lo-trinh"
            className="rounded-full px-3 py-1.5 text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
          >
            Lộ trình
          </Link>

          <span
            title="Số chủ đề đã đánh dấu hoàn thành"
            className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[11px] text-muted md:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            {mastered.length}/{chapters.length}
          </span>

          <ThemeToggle />

          <Link
            href="/topic/he-phuong-trinh"
            className="arrow-link rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper transition-colors hover:bg-accent hover:text-white sm:text-sm"
          >
            Bắt đầu học <span className="arrow">→</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
