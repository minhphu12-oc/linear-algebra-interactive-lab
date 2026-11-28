import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-28 text-center">
      <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-muted">404</span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Không tìm thấy chủ đề này</h1>
      <p className="mt-2 text-sm text-muted">Đường dẫn bạn truy cập không thuộc 9 chủ đề của khóa Đại số tuyến tính.</p>
      <Link
        href="/#lo-trinh"
        className="arrow-link mt-6 rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent hover:text-white"
      >
        Về Lộ trình học <span className="arrow">→</span>
      </Link>
    </main>
  );
}
