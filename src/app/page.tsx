import Link from "next/link";
import { chapters } from "@/data/curriculum";
import { HeroEquationCard } from "@/components/ui/HeroEquationCard";
import { RoadmapSection } from "@/components/home/RoadmapSection";
import { Reveal } from "@/components/ui/Reveal";
import { Tex } from "@/components/math/Tex";

export default function HomePage() {
  return (
    <main>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="bg-blueprint pointer-events-none absolute inset-0 -z-10" />

        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>Mục lục</span>
            <span>/</span>
            <span className="text-ink-2">Đại số tuyến tính</span>
            <span>/</span>
            <span className="font-mono text-accent">TOCB1101 · NEU · FDA</span>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
            <div>
              <div
                className="rise flex flex-wrap items-center gap-2 text-[11px]"
                style={{ "--delay": "40ms" } as React.CSSProperties}
              >
                <span className="rounded-full bg-ink px-3 py-1 font-mono font-semibold text-paper">TOCB1101</span>
                <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-ink-2">
                  {chapters.length} CHỦ ĐỀ · 36 BÀI TẬP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green/12 px-3 py-1 font-semibold text-green">
                  <span className="live-dot" /> 9 Phòng Lab tương tác
                </span>
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-[56px]">
                <span className="rise" style={{ "--delay": "120ms" } as React.CSSProperties}>
                  Đại số tuyến tính,
                </span>
                <br />
                <span
                  className="rise draw-underline text-accent"
                  style={{ "--delay": "240ms" } as React.CSSProperties}
                >
                  hiểu từ bản chất.
                </span>
              </h1>

              <p
                className="rise mt-6 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg"
                style={{ "--delay": "360ms" } as React.CSSProperties}
              >
                Từ khử Gauss–Jordan, bốn không gian con, trực giao hóa Gram–Schmidt đến trị riêng, SVD và ứng dụng trực
                tiếp trong <strong>Machine Learning &amp; AI</strong>. Chạm vào từng ký hiệu công thức, thử nghiệm trên
                đồ thị động và tự giải bài tập có hướng dẫn chi tiết.
              </p>

              <div
                className="rise mt-8 flex flex-wrap items-center gap-3"
                style={{ "--delay": "460ms" } as React.CSSProperties}
              >
                <Link
                  href="/topic/he-phuong-trinh"
                  className="arrow-link inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-white"
                >
                  Bắt đầu Chương 01 <span className="arrow">→</span>
                </Link>
                <Link
                  href="/topic/bien-doi-tuyen-tinh"
                  className="arrow-link inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/30"
                >
                  Thử Lab Biến đổi 2D <span className="arrow">→</span>
                </Link>
                <a
                  href="#lo-trinh"
                  className="inline-flex h-11 items-center px-3 text-sm text-muted transition-colors hover:text-ink"
                >
                  Xem lộ trình 9 chương ↓
                </a>
              </div>
            </div>

            <div className="rise" style={{ "--delay": "280ms" } as React.CSSProperties}>
              <HeroEquationCard />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- 4 Learning Pillars ---------------- */}
      <section className="border-t border-line bg-paper-2/45 py-14">
        <div className="mx-auto grid max-w-6xl gap-5 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              tag: "01 · INTERACTIVE MATH",
              title: "Công thức KaTeX sống",
              desc: "Rê chuột hoặc bấm vào từng ký hiệu để xem ý nghĩa hình học và giá trị thực đang chạy trong Lab.",
              color: "text-accent bg-accent-soft",
            },
            {
              tag: "02 · WHY & EXAMPLES",
              title: "Câu hỏi Tại sao? & 2 Ví dụ",
              desc: "Giải thích tận gốc vì sao định lý đúng thay vì học thuộc lòng, kèm 2 ví dụ giải từng bước mỗi công thức.",
              color: "text-coral bg-coral-soft",
            },
            {
              tag: "03 · HANDS-ON LABS",
              title: "9 Phòng Lab Trực quan",
              desc: "Khử Gauss, nghịch đảo [A|I], hình chiếu Lp, lưới cơ sở, 4 không gian con, Gram–Schmidt, Markov & SVD.",
              color: "text-green bg-green/12",
            },
            {
              tag: "04 · ML & AI BRIDGE",
              title: "Kết nối Machine Learning",
              desc: "Liên hệ trực tiếp với OLS Regression, LoRA, Attention QKᵀ, PageRank, PCA và 36 bài tập có lời giải.",
              color: "text-purple bg-purple/15",
            },
          ].map((p, i) => (
            <Reveal key={p.tag} delay={i * 60}>
              <div className="h-full rounded-2xl border border-line bg-surface p-5 transition-transform duration-300 hover:-translate-y-0.5">
                <span className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${p.color}`}>
                  {p.tag}
                </span>
                <h2 className="mt-3 text-base font-semibold tracking-tight text-ink">{p.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-2">{p.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- 9-Chapter Bento Roadmap ---------------- */}
      <RoadmapSection />

      {/* ---------------- Invertible Matrix Theorem Equivalence Map ---------------- */}
      <section className="border-t border-line py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple">Bản đồ kết nối toàn khóa</p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Định lý Ma trận Khả nghịch — 6 mệnh đề tương đương cho A ∈ ℝⁿˣⁿ
                </h2>
              </div>
              <p className="text-xs text-muted">Đúng một mệnh đề ⇔ Đúng cả sáu mệnh đề; Sai một ⇔ Sai cả sáu!</p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "1. Hệ phương trình", tex: "\\mathbf{A}\\mathbf{x} = \\mathbf{b} \\text{ có nghiệm duy nhất } \\forall\\mathbf{b}", note: "RREF của A chính là ma trận đơn vị Iₙ." },
              { title: "2. Định thức & Khả nghịch", tex: "\\det(\\mathbf{A}) \\ne 0 \\iff \\exists \\mathbf{A}^{-1}", note: "Thể tích hình hộp đơn vị không bị ép bẹp về 0." },
              { title: "3. Cơ sở & Cột độc lập", tex: "\\text{Các cột sinh } \\mathbb{R}^n \\text{ và độc lập}", note: "Tạo thành một cơ sở cho toàn bộ không gian ℝⁿ." },
              { title: "4. Hạng & Hạt nhân", tex: "\\operatorname{rank}(\\mathbf{A}) = n \\iff \\operatorname{Null}(\\mathbf{A}) = \\{\\mathbf{0}\\}", note: "Không có hướng đầu vào khác 0 nào bị xóa mất." },
              { title: "5. Ánh xạ Tuyến tính", tex: "T(\\mathbf{x}) = \\mathbf{A}\\mathbf{x} \\text{ vừa đơn ánh vừa toàn ánh}", note: "Song ánh (isomorphism) bảo toàn số chiều." },
              { title: "6. Trị riêng & Giá trị kỳ dị", tex: "\\lambda_i \\ne 0 \\;\\forall i \\iff \\sigma_{\\min}(\\mathbf{A}) > 0", note: "Tích các trị riêng bằng det(A) khác 0." },
            ].map((eq, idx) => (
              <Reveal key={idx} delay={idx * 55}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{eq.title}</h3>
                    <p className="mt-1 text-xs text-muted">{eq.note}</p>
                  </div>
                  <div className="mt-4 overflow-x-auto rounded-xl bg-paper-2/75 px-3 py-2.5 text-center text-xs">
                    <Tex>{eq.tex}</Tex>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
