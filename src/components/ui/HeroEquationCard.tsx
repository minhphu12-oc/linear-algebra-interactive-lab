"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tex } from "@/components/math/Tex";

const VIEWS = [
  {
    id: 0,
    num: "01",
    label: "Giải hệ phương trình",
    sub: "Giao điểm của các đường thẳng / mặt phẳng",
    formula: "\\begin{cases} 2x_1 + x_2 = 5 \\\\ x_1 - x_2 = 1 \\end{cases} \\implies \\mathbf{x} = (2, 1)",
    link: "/topic/he-phuong-trinh",
  },
  {
    id: 1,
    num: "02",
    label: "Ghép các cột ma trận",
    sub: "Tổ hợp tuyến tính x₁·cột₁ + x₂·cột₂ = b",
    formula: "2\\begin{bmatrix}2\\\\1\\end{bmatrix} + 1\\begin{bmatrix}1\\\\-1\\end{bmatrix} = \\begin{bmatrix}5\\\\1\\end{bmatrix}",
    link: "/topic/span-co-so",
  },
  {
    id: 2,
    num: "03",
    label: "Biến đổi không gian",
    sub: "Ma trận A co giãn và xoay toàn bộ mặt phẳng",
    formula: "T(\\mathbf{x}) = \\mathbf{A}\\mathbf{x}, \\quad \\text{diện tích} \\times |\\det(\\mathbf{A})|",
    link: "/topic/bien-doi-tuyen-tinh",
  },
  {
    id: 3,
    num: "04",
    label: "Mô hình hóa dữ liệu ML",
    sub: "Chiếu vuông góc khi Ax = b vô nghiệm (Least Squares)",
    formula: "\\hat{\\mathbf{x}} = (\\mathbf{A}^T\\mathbf{A})^{-1}\\mathbf{A}^T\\mathbf{b}",
    link: "/topic/truc-giao-binh-phuong-toi-thieu",
  },
] as const;

export function HeroEquationCard() {
  const [active, setActive] = useState<number>(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActive((cur) => (cur + 1) % VIEWS.length);
    }, 3400);
    return () => clearInterval(id);
  }, [paused]);

  const v = VIEWS[active];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_28px_75px_-42px_rgba(43,89,255,0.32)] transition-shadow duration-500 hover:shadow-[0_34px_85px_-38px_rgba(43,89,255,0.42)]"
    >
      {/* Decorative concentric rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full border border-accent/15 shadow-[0_0_0_24px_rgba(43,89,255,0.04)]"
      />

      <div className="relative flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="live-dot" />
          <span className="font-mono uppercase tracking-[0.16em] text-muted">Ý tưởng xuyên suốt</span>
        </div>
        <span className="rounded-full bg-paper-2 px-2.5 py-0.5 font-mono text-muted">
          Góc nhìn 0{active + 1} / 04
        </span>
      </div>

      {/* Big colored equation */}
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div className="text-5xl font-bold tracking-tight sm:text-6xl">
          <span className="text-accent">A</span>
          <span className="ml-1 text-purple">x</span>
          <span className="mx-2 font-light text-muted">=</span>
          <span className="text-coral">b</span>
        </div>
        <span className="text-right text-xs text-muted">Một phương trình,<br />bốn bản chất hình học</span>
      </div>

      {/* Animated SVG Canvas for the active perspective */}
      <div key={active} className="fade-in mt-4 overflow-hidden rounded-2xl border border-line bg-paper/70 p-3">
        <svg viewBox="0 0 320 135" className="block w-full select-none">
          {/* subtle grid */}
          {[40, 80, 120, 160, 200, 240, 280].map((gx) => (
            <line key={gx} x1={gx} y1={8} x2={gx} y2={127} stroke="var(--line)" strokeWidth="0.7" />
          ))}
          {[32, 68, 104].map((gy) => (
            <line key={gy} x1={12} y1={gy} x2={308} y2={gy} stroke="var(--line)" strokeWidth="0.7" />
          ))}

          {active === 0 && (
            <g>
              {/* Two lines intersecting at (185, 56) */}
              <line x1={45} y1={18} x2={255} y2={122} stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={55} y1={116} x2={265} y2={20} stroke="var(--coral)" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx={162} cy={67} r={11} fill="var(--purple)" opacity="0.2" />
              <circle cx={162} cy={67} r={5.5} fill="var(--purple)" stroke="var(--surface)" strokeWidth="2" />
              <text x={175} y={64} className="fill-ink font-mono text-[10.5px] font-semibold">
                x* = (2, 1)
              </text>
              <text x={54} y={32} className="fill-accent font-mono text-[10px]">2x₁ + x₂ = 5</text>
              <text x={200} y={28} className="fill-coral font-mono text-[10px]">x₁ − x₂ = 1</text>
            </g>
          )}

          {active === 1 && (
            <g>
              <defs>
                <marker id="h-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
                </marker>
                <marker id="h-arr-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--purple)" />
                </marker>
                <marker id="h-arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--coral)" />
                </marker>
              </defs>
              {/* Origin (60, 108) -> 2*a1 to (190, 42) -> +1*a2 to (245, 76) */}
              <line x1={60} y1={108} x2={188} y2={42} stroke="var(--accent)" strokeWidth="2.4" markerEnd="url(#h-arr-b)" />
              <line x1={188} y1={42} x2={246} y2={76} stroke="var(--purple)" strokeWidth="2.2" strokeDasharray="4 3" markerEnd="url(#h-arr-p)" />
              <line x1={60} y1={108} x2={246} y2={76} stroke="var(--coral)" strokeWidth="2.8" markerEnd="url(#h-arr-c)" />
              <text x={102} y={62} className="fill-accent font-mono text-[10px] font-semibold">x₁·a₁</text>
              <text x={208} y={53} className="fill-purple font-mono text-[10px] font-semibold">+ x₂·a₂</text>
              <text x={156} y={106} className="fill-coral font-mono text-[10.5px] font-semibold">= b</text>
            </g>
          )}

          {active === 2 && (
            <g>
              {/* Unit square -> sheared parallelogram */}
              <polygon
                points="72,102 122,102 122,52 72,52"
                fill="var(--muted)"
                fillOpacity="0.12"
                stroke="var(--muted)"
                strokeDasharray="3 3"
              />
              <polygon
                points="158,105 245,88 272,30 185,47"
                fill="var(--accent)"
                fillOpacity="0.18"
                stroke="var(--accent)"
                strokeWidth="2"
              />
              <path d="M128,76 Q145,62 162,72" fill="none" stroke="var(--coral)" strokeWidth="1.8" />
              <text x={75} y={118} className="fill-muted font-mono text-[9.5px]">Miền gốc x</text>
              <text x={182} y={118} className="fill-accent font-mono text-[9.5px] font-semibold">Ảnh biến đổi Ax</text>
            </g>
          )}

          {active === 3 && (
            <g>
              {/* Data scatter + OLS regression line */}
              <line x1={48} y1={108} x2={272} y2={28} stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
              {[
                [75, 86, 98],
                [118, 95, 83],
                [160, 52, 68],
                [205, 64, 52],
                [248, 24, 37],
              ].map(([px, py, yhat], idx) => (
                <g key={idx}>
                  <line x1={px} y1={py} x2={px} y2={yhat} stroke="var(--coral)" strokeWidth="1.6" strokeDasharray="3 2" />
                  <circle cx={px} cy={py} r={4.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.5" />
                </g>
              ))}
              <text x={156} y={116} className="fill-coral font-mono text-[10px]">
                min ‖Ax − b‖₂ (Least Squares)
              </text>
            </g>
          )}
        </svg>

        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-1.5 text-xs">
          <div className="no-scrollbar min-w-0 overflow-x-auto">
            <Tex>{v.formula}</Tex>
          </div>
          <Link href={v.link} className="arrow-link shrink-0 font-mono text-[11px] font-semibold text-accent">
            Mở Lab <span className="arrow">→</span>
          </Link>
        </div>
      </div>

      {/* 4 interactive selector buttons */}
      <div className="mt-4 grid grid-cols-2 gap-1.5">
        {VIEWS.map((item) => {
          const on = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all duration-200 ${
                on
                  ? "border-accent/50 bg-accent-soft/65 font-semibold text-ink"
                  : "border-line bg-paper/50 text-ink-2 hover:border-ink/25 hover:text-ink"
              }`}
            >
              <span className={`font-mono text-[10px] ${on ? "text-accent" : "text-muted"}`}>{item.num}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
