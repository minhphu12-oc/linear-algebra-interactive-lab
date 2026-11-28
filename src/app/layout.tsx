import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";
import { SiteHeader } from "@/components/ui/SiteHeader";

const sans = Be_Vietnam_Pro({
  variable: "--font-sans-vn",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-vn",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: {
    default: "Đại số tuyến tính · Interactive Lab (TOCB1101 · NEU FDA)",
    template: "%s · Đại số tuyến tính · Lab",
  },
  description:
    "Học Đại số tuyến tính từ bản chất hình học đến ứng dụng Machine Learning qua 9 phòng lab tương tác, công thức sống, câu hỏi Tại sao? và 36 bài tập có lời giải.",
};

const themeScript = `(() => {
  try {
    const saved = localStorage.getItem("linalg-theme");
    const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (dark) document.documentElement.classList.add("dark");
  } catch {}
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line bg-surface/40">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-xs text-muted md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold text-ink">Đại số tuyến tính · Phòng thí nghiệm tương tác (TOCB1101)</p>
              <p className="mt-1">
                Biên soạn mở rộng từ chương trình Linear Algebra · Faculty of Data Science and Artificial Intelligence
                (FDA), NEU — kết nối trực tiếp với Machine Learning &amp; AI.
              </p>
            </div>
            <Link href="/#lo-trinh" className="arrow-link shrink-0 font-medium text-ink hover:text-accent">
              Về lộ trình 9 chương <span className="arrow">↑</span>
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
