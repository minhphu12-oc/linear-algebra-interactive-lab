import { Suspense, type ComponentType } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters, getTopic } from "@/data/curriculum";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { TopicMobileStrip, TopicSidebar } from "@/components/lesson/TopicSidebar";

import Topic01Systems from "@/content/Topic01Systems";
import Topic02Matrices from "@/content/Topic02Matrices";
import Topic03Vectors from "@/content/Topic03Vectors";
import Topic04Basis from "@/content/Topic04Basis";
import Topic05Subspaces from "@/content/Topic05Subspaces";
import Topic06Orthogonality from "@/content/Topic06Orthogonality";
import Topic07Transforms from "@/content/Topic07Transforms";
import Topic08Eigen from "@/content/Topic08Eigen";
import Topic09Svd from "@/content/Topic09Svd";

const REGISTRY: Record<string, ComponentType> = {
  "he-phuong-trinh": Topic01Systems,
  "ma-tran-dinh-thuc": Topic02Matrices,
  "vector-euclid": Topic03Vectors,
  "span-co-so": Topic04Basis,
  "hang-bon-khong-gian": Topic05Subspaces,
  "truc-giao-binh-phuong-toi-thieu": Topic06Orthogonality,
  "bien-doi-tuyen-tinh": Topic07Transforms,
  "tri-rieng-cheo-hoa": Topic08Eigen,
  "svd-toan-phuong-pca": Topic09Svd,
};

export async function generateStaticParams() {
  return chapters.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = getTopic(slug);
  if (!found) return { title: "Không tìm thấy chủ đề" };
  return {
    title: `${found.chapter.number}. ${found.chapter.title}`,
    description: found.chapter.summary,
  };
}

async function TopicContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getTopic(slug);
  if (!found) notFound();

  const { chapter, prev, next } = found;
  const LessonBody = REGISTRY[chapter.slug];
  if (!LessonBody) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-9 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link href="/#lo-trinh" className="transition-colors hover:text-ink">
          Lộ trình
        </Link>
        <span>/</span>
        <span>
          Phần {chapter.part} · {chapter.partTitle}
        </span>
        <span>/</span>
        <span className="font-mono text-ink">Chủ đề {chapter.number}</span>
      </nav>

      <TopicMobileStrip currentSlug={chapter.slug} />

      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_235px]">
        <article className="min-w-0">
          <header className="border-b border-line pb-7">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-paper">
                CHỦ ĐỀ {chapter.number}
              </span>
              <span className="font-mono text-muted">{chapter.enTitle}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green/12 px-2.5 py-0.5 font-semibold text-green">
                <span className="live-dot" /> Lab {chapter.number} sẵn sàng
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[40px]">
              {chapter.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-2">{chapter.summary}</p>
          </header>

          <LessonBody />

          {/* Prev / Next navigation */}
          <nav
            aria-label="Chuyển chủ đề"
            className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                href={`/topic/${prev.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="font-mono text-[11px] text-muted">← Chủ đề trước</span>
                <span className="mt-1.5 font-semibold tracking-tight group-hover:text-accent">
                  {prev.number}. {prev.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/#lo-trinh"
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="font-mono text-[11px] text-muted">← Tổng quan</span>
                <span className="mt-1.5 font-semibold tracking-tight group-hover:text-accent">
                  Quay về Lộ trình 9 chương
                </span>
              </Link>
            )}

            {next ? (
              <Link
                href={`/topic/${next.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-right transition-all duration-300 hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="font-mono text-[11px] text-muted">Chủ đề tiếp theo →</span>
                <span className="mt-1.5 font-semibold tracking-tight group-hover:text-accent">
                  {next.number}. {next.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/#lo-trinh"
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-right transition-all duration-300 hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="font-mono text-[11px] text-muted">Hoàn tất lộ trình ✦</span>
                <span className="mt-1.5 font-semibold tracking-tight group-hover:text-accent">
                  Xem lại Bản đồ kết nối toàn khóa →
                </span>
              </Link>
            )}
          </nav>
        </article>

        <TopicSidebar currentSlug={chapter.slug} />
      </div>
    </main>
  );
}

export default function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <ScrollProgress />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-6 py-16 text-sm text-muted">Đang tải nội dung chủ đề…</div>
        }
      >
        <TopicContent params={params} />
      </Suspense>
    </>
  );
}
