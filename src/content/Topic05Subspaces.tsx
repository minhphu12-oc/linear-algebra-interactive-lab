"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { clamp, decomposeFourSubspaces2D, fmtNum, type Mat2, type Vec2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  rank: {
    label: "Hạng ma trận rank(A)",
    desc: "Số chiều của cả Không gian hàng Row(A) lẫn Không gian cột Col(A) — hai không gian này luôn có CÙNG số chiều!",
    live: "rank",
    color: ACCENT,
  },
  nullity: {
    label: "Số khuyết nullity(A) = dim Null(A)",
    desc: "Số chiều bị phép biến đổi A bóp nghẹt về vector 0.",
    live: "nullity",
    color: CORAL,
  },
  ncols: {
    label: "Số cột n (chiều không gian đầu vào)",
    desc: "Định luật bảo toàn số chiều: chiều sống sót (rank) + chiều bị triệt tiêu (nullity) = tổng chiều đầu vào n.",
    live: "ncols",
    color: PURPLE,
  },
  xr: {
    label: "Thành phần hàng xᵣ ∈ Row(A)",
    desc: "Phần duy nhất của x thực sự tạo ra đầu ra Ax = Axᵣ.",
    live: "xr",
    color: ACCENT,
  },
  xn: {
    label: "Thành phần không xₙ ∈ Null(A)",
    desc: "Vuông góc với Row(A) và bị triệt tiêu hoàn toàn: Axₙ = 0!",
    live: "xn",
    color: CORAL,
  },
};

const MATRICES: { id: string; label: string; A: Mat2; note: string }[] = [
  {
    id: "r1",
    label: "Hạng 1: [[1, 2], [2, 4]]",
    A: [
      [1, 2],
      [2, 4],
    ],
    note: "Row(A) = span{(1,2)} vuông góc với Null(A) = span{(−2,1)}; mọi đầu ra Ax nằm trên đường thẳng Col(A) = span{(1,2)}.",
  },
  {
    id: "r1b",
    label: "Chiếu xiên Hạng 1: [[1, −1], [−1, 1]]",
    A: [
      [1, -1],
      [-1, 1],
    ],
    note: "Null(A) là đường phân giác y = x (bị xóa về 0), còn Row(A) là đường y = −x.",
  },
  {
    id: "r2",
    label: "Đủ hạng (Rank 2): [[1.2, 0.4], [0.2, 1.1]]",
    A: [
      [1.2, 0.4],
      [0.2, 1.1],
    ],
    note: "Null(A) = {0} (nullity = 0): không chiều nào bị mất, Row(A) = Col(A) = toàn bộ ℝ²!",
  },
];

function FourSubspacesLab() {
  const store = useLiveStore();
  const [matId, setMatId] = useState("r1");
  const [x, setX] = useState<Vec2>([2.0, 2.5]);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const preset = MATRICES.find((m) => m.id === matId) ?? MATRICES[0];
  const dec = useMemo(() => decomposeFourSubspaces2D(preset.A, x), [preset.A, x]);

  useEffect(() => {
    store.setValues({
      rank: String(dec.rank),
      nullity: String(dec.nullity),
      ncols: "2",
      xr: `(${fmtNum(dec.xRow[0])}, ${fmtNum(dec.xRow[1])})`,
      xn: `(${fmtNum(dec.xNull[0])}, ${fmtNum(dec.xNull[1])})`,
    });
  }, [store, dec]);

  const VB = 380;
  const O = 190;
  const K = 36;
  const sx = (v: number) => O + v * K;
  const sy = (v: number) => O - v * K;

  const updateX = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VB;
    const py = ((e.clientY - r.top) / r.height) * VB;
    setX([
      Math.round(clamp((px - O) / K, -3.5, 3.5) * 4) / 4,
      Math.round(clamp((O - py) / K, -3.5, 3.5) * 4) / 4,
    ]);
  };

  return (
    <LabShell
      code="LAB 05"
      title="Phân tách Trực giao x = xᵣ + xₙ trên Bốn Không gian Con"
      badge={
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
          rank({dec.rank}) + nullity({dec.nullity}) = 2
        </span>
      }
      hint="Kéo vector đầu vào x (tím): phần xₙ trên đường cam bị xóa về 0, chỉ phần xᵣ trên đường xanh tạo ra Ax!"
      toolbar={MATRICES.map((m) => (
        <LabButton key={m.id} variant={matId === m.id ? "primary" : "ghost"} onClick={() => setMatId(m.id)}>
          {m.label.split(":")[0]}
        </LabButton>
      ))}
      controls={
        <p className="px-2 text-xs leading-relaxed text-muted">{preset.note}</p>
      }
      stats={[
        { label: "rank(A)", value: String(dec.rank), tok: "rank", color: ACCENT },
        { label: "nullity(A)", value: String(dec.nullity), tok: "nullity", color: CORAL },
        { label: "xᵣ ∈ Row(A)", value: `(${fmtNum(dec.xRow[0])}, ${fmtNum(dec.xRow[1])})`, tok: "xr", color: ACCENT },
        { label: "xₙ ∈ Null(A)", value: `(${fmtNum(dec.xNull[0])}, ${fmtNum(dec.xNull[1])})`, tok: "xn", color: CORAL },
        { label: "Ảnh đầu ra Ax = Axᵣ", value: `(${fmtNum(dec.Ax[0])}, ${fmtNum(dec.Ax[1])})`, color: GREEN },
      ]}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB} ${VB}`}
        className="block aspect-square w-full cursor-crosshair touch-none select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragging.current = true;
          updateX(e);
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateX(e);
        }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        {Array.from({ length: 9 }, (_, i) => i - 4).map((k) => (
          <g key={k}>
            <line x1={sx(k)} y1={14} x2={sx(k)} y2={VB - 14} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
            <line x1={14} y1={sy(k)} x2={VB - 14} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
          </g>
        ))}

        {/* Row(A) & Null(A) orthogonal lines when rank = 1 */}
        {dec.rowDir && dec.nullDir && (
          <g>
            <line
              x1={sx(-5 * dec.rowDir[0])}
              y1={sy(-5 * dec.rowDir[1])}
              x2={sx(5 * dec.rowDir[0])}
              y2={sy(5 * dec.rowDir[1])}
              stroke="var(--accent)"
              strokeWidth={2}
              strokeOpacity={0.45}
            />
            <line
              x1={sx(-5 * dec.nullDir[0])}
              y1={sy(-5 * dec.nullDir[1])}
              x2={sx(5 * dec.nullDir[0])}
              y2={sy(5 * dec.nullDir[1])}
              stroke="var(--coral)"
              strokeWidth={2}
              strokeOpacity={0.45}
              strokeDasharray="6 4"
            />
            <text x={sx(3.4 * dec.rowDir[0])} y={sy(3.4 * dec.rowDir[1]) - 8} className="fill-accent font-mono text-[10.5px] font-semibold">
              Row(A)
            </text>
            <text x={sx(3.1 * dec.nullDir[0]) + 6} y={sy(3.1 * dec.nullDir[1])} className="fill-coral font-mono text-[10.5px] font-semibold">
              Null(A) ⊥ Row(A)
            </text>
          </g>
        )}

        {/* Rectangle showing x = x_r + x_n */}
        <line x1={sx(dec.xRow[0])} y1={sy(dec.xRow[1])} x2={sx(x[0])} y2={sy(x[1])} stroke="var(--coral)" strokeDasharray="3 3" />
        <line x1={sx(dec.xNull[0])} y1={sy(dec.xNull[1])} x2={sx(x[0])} y2={sy(x[1])} stroke="var(--accent)" strokeDasharray="3 3" />

        {/* xRow */}
        <line x1={O} y1={O} x2={sx(dec.xRow[0])} y2={sy(dec.xRow[1])} stroke="var(--accent)" strokeWidth={3} />
        <circle cx={sx(dec.xRow[0])} cy={sy(dec.xRow[1])} r={4.5} fill="var(--accent)" />

        {/* xNull */}
        <line x1={O} y1={O} x2={sx(dec.xNull[0])} y2={sy(dec.xNull[1])} stroke="var(--coral)" strokeWidth={3} />
        <circle cx={sx(dec.xNull[0])} cy={sy(dec.xNull[1])} r={4.5} fill="var(--coral)" />

        {/* Output Ax (clamped slightly inside view if huge) */}
        <line
          x1={O}
          y1={O}
          x2={sx(clamp(dec.Ax[0], -4.5, 4.5))}
          y2={sy(clamp(dec.Ax[1], -4.5, 4.5))}
          stroke="var(--green)"
          strokeWidth={2.4}
          strokeOpacity={0.8}
        />
        <circle cx={sx(clamp(dec.Ax[0], -4.5, 4.5))} cy={sy(clamp(dec.Ax[1], -4.5, 4.5))} r={5} fill="var(--green)" />
        <text
          x={sx(clamp(dec.Ax[0], -4.2, 4.2)) + 8}
          y={sy(clamp(dec.Ax[1], -4.2, 4.2)) + 4}
          className="fill-green font-mono text-[10.5px] font-semibold"
        >
          Ax
        </text>

        {/* Draggable input x */}
        <line x1={O} y1={O} x2={sx(x[0])} y2={sy(x[1])} stroke="var(--purple)" strokeWidth={2.6} />
        <circle cx={sx(x[0])} cy={sy(x[1])} r={7.5} fill="var(--purple)" stroke="var(--surface)" strokeWidth={2} />
        <text x={sx(x[0]) + 9} y={sy(x[1]) - 7} className="fill-purple font-mono text-[11px] font-semibold">
          x({fmtNum(x[0])}, {fmtNum(x[1])})
        </text>
      </svg>
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "hang-bon-khong-gian",
  intuition: (
    <>
      <P>
        Giáo sư Gilbert Strang (MIT) gọi định lý ở chương này là <strong>Định lý Cơ bản của Đại số Tuyến tính</strong>{" "}
        (Fundamental Theorem of Linear Algebra): mọi ma trận <Tex>{"\\mathbf{A} \\in \\mathbb{R}^{m\\times n}"}</Tex> đều
        chia không gian đầu vào <Tex>{"\\mathbb{R}^n"}</Tex> và không gian đầu ra <Tex>{"\\mathbb{R}^m"}</Tex> thành{" "}
        <strong>hai cặp không gian con vuông góc nhau tuyệt đối</strong>.
      </P>
      <P>
        Hiểu được bức tranh này, bạn nhìn thấu ngay lập tức khi nào <Tex>{"\\mathbf{A}\\mathbf{x}=\\mathbf{b}"}</Tex> có
        nghiệm (<Tex>{"\\mathbf{b} \\in \\operatorname{Col}(\\mathbf{A})"}</Tex>), khi nào nghiệm duy nhất (
        <Tex>{"\\operatorname{Null}(\\mathbf{A})=\\{\\mathbf{0}\\}"}</Tex>), và vì sao ma trận hạng thấp nén được dữ liệu.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Hạng Dòng bằng Hạng Cột: rank(A) = rank(Aᵀ)",
      tex: "\\dim \\operatorname{Row}(\\mathbf{A}) = \\dim \\operatorname{Col}(\\mathbf{A}) = r \\le \\min(m, n)",
      body: "Dù một ma trận có 10 dòng và 1,000,000 cột (trông cực kỳ khác nhau giữa hàng và cột!), số dòng độc lập tối đa luôn BẰNG ĐÚNG số cột độc lập tối đa, vì cả hai đều đếm số phần tử pivot!",
    },
    {
      title: "Cách tìm Cơ sở đúng cho Row(A), Col(A) và Null(A)",
      tex: "\\text{Col}(\\mathbf{A}): \\text{lấy cột pivot từ ma trận GỐC } \\mathbf{A}!",
      body: "Cảnh báo bẫy thi cử kinh điển: phép biến đổi dòng giữ nguyên Row(A) nhưng LÀM ĐỔI Col(A)! Vì vậy sau khi khử RREF để biết cột nào có pivot, ta phải quay lại lấy các cột đó trên ma trận A ban đầu.",
    },
    {
      title: "Tính Trực giao Bù: Row(A) ⊥ Null(A) & Col(A) ⊥ Null(Aᵀ)",
      tex: "\\mathbf{A}\\mathbf{x} = \\mathbf{0} \\iff (\\text{mọi dòng của } \\mathbf{A}) \\cdot \\mathbf{x} = 0",
      body: "Phương trình Ax = 0 chẳng qua nói rằng vector x vuông góc với TẤT CẢ các dòng của A! Do đó x vuông góc với toàn bộ không gian sinh bởi các dòng là Row(A).",
    },
    {
      title: "Hạng của tích ma trận: rank(AB) ≤ min(rank A, rank B)",
      tex: "\\operatorname{rank}(\\mathbf{A}^T\\mathbf{A}) = \\operatorname{rank}(\\mathbf{A}\\mathbf{A}^T) = \\operatorname{rank}(\\mathbf{A})",
      body: "Đi qua một nút cổ chai hạng thấp không bao giờ làm tăng số chiều thông tin; đặc biệt AᵀA có cùng không gian nghiệm và cùng hạng với A!",
    },
  ],
  formulas: [
    {
      title: "Định lý Hạng – Số khuyết (Rank–Nullity Theorem)",
      caption: "Định luật bảo toàn số chiều giữa đầu vào, phần bị xóa và phần đầu ra",
      tex: "\\tok{rank}{\\operatorname{rank}(\\mathbf{A})} + \\tok{nullity}{\\operatorname{nullity}(\\mathbf{A})} = \\tok{ncols}{n} \\qquad (\\mathbf{A} \\in \\mathbb{R}^{m\\times \\tok{ncols}{n}})",
      tokens,
      why: [
        {
          question: <>Tại sao tổng số chiều của ảnh <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex> và hạt nhân <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex> luôn bằng số cột <Tex>{"n"}</Tex> mà không phải số dòng <Tex>{"m"}</Tex>?</>,
          answer: (
            <>
              Vì <Tex>{"\\mathbf{A}"}</Tex> nhận đầu vào <Tex>{"\\mathbf{x} \\in \\mathbb{R}^n"}</Tex> có <Tex>{"n"}</Tex>{" "}
              bậc tự do (ứng với <Tex>{"n"}</Tex> cột): sau khi khử RREF, có <Tex>{"r"}</Tex> cột chứa pivot (tạo ra{" "}
              <Tex>{"r"}</Tex> hướng độc lập ở đầu ra) và đúng <Tex>{"n - r"}</Tex> cột không chứa pivot (trở thành{" "}
              <Tex>{"n - r"}</Tex> biến tự do sinh ra <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex>). Tổng{" "}
              <Tex>{"r + (n - r) = n"}</Tex> luôn bảo toàn!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Ví dụ Slide NEU",
          title: "Tìm Null(A), nullity(A) và kiểm chứng Rank–Nullity cho ma trận 2×3",
          scenario: <>Cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 3 & 1\\\\ 0 & 2 & -1\\end{bmatrix}"}</Tex> (<Tex>{"m=2,\\, n=3"}</Tex>).</>,
          steps: [
            <>Cột 1 và cột 2 đã ở dạng bậc thang có 2 pivot nên <Tex>{"\\operatorname{rank}(\\mathbf{A}) = 2"}</Tex>.</>,
            <>Giải <Tex>{"\\mathbf{A}\\mathbf{x} = \\mathbf{0}"}</Tex>: từ dòng 2 có <Tex>{"2x_2 - x_3 = 0 \\implies x_3 = 2x_2"}</Tex>; thế lên dòng 1 được <Tex>{"x_1 = -3x_2 - 2x_2 = -5x_2"}</Tex>.</>,
            <>Đặt <Tex>{"x_2 = t"}</Tex>: <Tex>{"\\operatorname{Null}(\\mathbf{A}) = \\operatorname{Span}\\{(-5, 1, 2)^T\\}"}</Tex> nên <Tex>{"\\operatorname{nullity}(\\mathbf{A}) = 1"}</Tex>.</>,
          ],
          result: <><Tex>{"\\operatorname{rank}(\\mathbf{A}) + \\operatorname{nullity}(\\mathbf{A}) = 2 + 1 = 3 = n"}</Tex> (khớp chính xác số cột!).</>,
        },
        {
          tag: "Bẫy cột Pivot",
          title: "Tìm cơ sở cho cả Col(A) và Row(A) mà không mắc bẫy đổi dòng",
          scenario: <>Cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 2 & 3\\\\ 2 & 4 & 7\\end{bmatrix}"}</Tex>. Tìm cơ sở của <Tex>{"\\operatorname{Row}(\\mathbf{A})"}</Tex> và <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex>.</>,
          steps: [
            <>Khử <Tex>{"R_2 - 2R_1"}</Tex> thu được <Tex>{"\\mathbf{U} = \\begin{bmatrix}1 & 2 & 3\\\\ 0 & 0 & 1\\end{bmatrix}"}</Tex> — các cột pivot là <strong>cột 1 và cột 3</strong>.</>,
            <>Cơ sở <Tex>{"\\operatorname{Row}(\\mathbf{A})"}</Tex> lấy 2 dòng khác 0 của <Tex>{"\\mathbf{U}"}</Tex>: <Tex>{"\\{(1,2,3)^T, (0,0,1)^T\\}"}</Tex>.</>,
            <>Cơ sở <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex> lấy <strong>cột 1 và cột 3 của ma trận A gốc</strong>: <Tex>{"\\{(1,2)^T, (3,7)^T\\}"}</Tex> (chứ KHÔNG lấy <Tex>{"(1,0)^T"}</Tex> của <Tex>{"\\mathbf{U}"}</Tex>!).</>,
          ],
          result: <>Cả hai không gian con đều có số chiều bằng <Tex>{"\\operatorname{rank}(\\mathbf{A}) = 2"}</Tex>.</>,
        },
      ],
    },
    {
      title: "Phân rã Trực giao Đầu vào ℝⁿ = Row(A) ⊕ Null(A)",
      caption: "Rê chuột lên xᵣ và xₙ rồi kéo vector x trên Lab 05 để chứng kiến Ax = Axᵣ",
      tex: "\\mathbf{x} = \\tok{xr}{\\mathbf{x}_r} + \\tok{xn}{\\mathbf{x}_n}, \\quad \\tok{xr}{\\mathbf{x}_r}\\cdot\\tok{xn}{\\mathbf{x}_n} = 0, \\quad \\mathbf{A}\\mathbf{x} = \\mathbf{A}\\tok{xr}{\\mathbf{x}_r} + \\underbrace{\\mathbf{A}\\tok{xn}{\\mathbf{x}_n}}_{\\mathbf{0}}",
      tokens,
      why: [
        {
          question: <>Tại sao nghiệm có chuẩn Euclid <Tex>{"\\|\\mathbf{x}\\|_2"}</Tex> nhỏ nhất của hệ vô số nghiệm <Tex>{"\\mathbf{A}\\mathbf{x}=\\mathbf{b}"}</Tex> lại chính là nghiệm nằm hoàn toàn trong <Tex>{"\\operatorname{Row}(\\mathbf{A})"}</Tex>?</>,
          answer: (
            <>
              Mọi nghiệm đều có dạng <Tex>{"\\mathbf{x} = \\mathbf{x}_r + \\mathbf{x}_n"}</Tex> với{" "}
              <Tex>{"\\mathbf{x}_r \\perp \\mathbf{x}_n"}</Tex>. Theo định lý Pythagoras:{" "}
              <Tex>{"\\|\\mathbf{x}\\|_2^2 = \\|\\mathbf{x}_r\\|_2^2 + \\|\\mathbf{x}_n\\|_2^2 \\ge \\|\\mathbf{x}_r\\|_2^2"}</Tex>!
              Muốn <Tex>{"\\|\\mathbf{x}\\|_2"}</Tex> nhỏ nhất, ta chỉ việc triệt tiêu phần thừa{" "}
              <Tex>{"\\mathbf{x}_n = \\mathbf{0}"}</Tex> — đó chính là nghiệm giả nghịch đảo Moore–Penrose{" "}
              <Tex>{"\\mathbf{x}^+ = \\mathbf{A}^\\dagger\\mathbf{b} \\in \\operatorname{Row}(\\mathbf{A})"}</Tex>!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tách trực giao",
          title: "Tách x = (3, 1) thành xᵣ ∈ Row(A) và xₙ ∈ Null(A)",
          scenario: <>Cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 2\\\\ 2 & 4\\end{bmatrix}"}</Tex> và <Tex>{"\\mathbf{x} = (3, 1)^T"}</Tex>.</>,
          steps: [
            <>Ta có <Tex>{"\\operatorname{Row}(\\mathbf{A}) = \\operatorname{Span}\\{(1, 2)^T\\}"}</Tex> và <Tex>{"\\operatorname{Null}(\\mathbf{A}) = \\operatorname{Span}\\{(-2, 1)^T\\}"}</Tex>.</>,
            <>Chiếu <Tex>{"\\mathbf{x}"}</Tex> lên <Tex>{"\\mathbf{r}=(1,2)^T"}</Tex>: <Tex>{"\\mathbf{x}_r = \\frac{3(1)+1(2)}{1^2+2^2}(1,2)^T = (1, 2)^T"}</Tex>.</>,
            <>Phần còn lại <Tex>{"\\mathbf{x}_n = \\mathbf{x} - \\mathbf{x}_r = (2, -1)^T \\in \\operatorname{Null}(\\mathbf{A})"}</Tex> (thử lại <Tex>{"\\mathbf{A}\\mathbf{x}_n = (0,0)^T"}</Tex> và <Tex>{"\\mathbf{A}\\mathbf{x}_r = (5,10)^T = \\mathbf{A}\\mathbf{x}"}</Tex>).</>,
          ],
          result: <><Tex>{"(3,1) = (1,2) + (2,-1)"}</Tex>, hai thành phần vuông góc nhau (<Tex>{"1\\cdot 2 + 2(-1)=0"}</Tex>).</>,
        },
        {
          tag: "Đẳng thức Hạng",
          title: "Chứng minh Ker(AᵀA) = Ker(A) (Tại sao XᵀX khả nghịch khi cột của X độc lập?)",
          scenario: <>Giải thích vì sao nếu <Tex>{"\\mathbf{X} \\in \\mathbb{R}^{N\\times d}"}</Tex> có các cột độc lập (<Tex>{"\\operatorname{rank}(\\mathbf{X})=d"}</Tex>) thì <Tex>{"\\mathbf{X}^T\\mathbf{X}"}</Tex> chắc chắn khả nghịch.</>,
          steps: [
            <>Nếu <Tex>{"\\mathbf{X}^T\\mathbf{X}\\mathbf{w} = \\mathbf{0}"}</Tex>, nhân trái với <Tex>{"\\mathbf{w}^T"}</Tex> được <Tex>{"\\mathbf{w}^T\\mathbf{X}^T\\mathbf{X}\\mathbf{w} = \\|\\mathbf{X}\\mathbf{w}\\|_2^2 = 0 \\implies \\mathbf{X}\\mathbf{w} = \\mathbf{0}"}</Tex>.</>,
            <>Do đó <Tex>{"\\operatorname{Null}(\\mathbf{X}^T\\mathbf{X}) = \\operatorname{Null}(\\mathbf{X})"}</Tex>, suy ra <Tex>{"\\operatorname{rank}(\\mathbf{X}^T\\mathbf{X}) = \\operatorname{rank}(\\mathbf{X}) = d"}</Tex>.</>,
          ],
          result: <>Ma trận vuông <Tex>{"\\mathbf{X}^T\\mathbf{X}"}</Tex> cỡ <Tex>{"d\\times d"}</Tex> có hạng đủ bằng <Tex>{"d"}</Tex> nên luôn khả nghịch!</>,
        },
      ],
    },
  ],
  lab: <FourSubspacesLab />,
  experiments: [
    <>Ở chế độ <strong>Hạng 1</strong>, kéo đầu mút <Tex>{"\\mathbf{x}"}</Tex> trượt dọc theo đường đứt nét cam <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex>: vector đầu ra <Tex>{"\\mathbf{A}\\mathbf{x}"}</Tex> chập cứng tại gốc tọa độ <Tex>{"(0,0)"}</Tex>!</>,
    <>Kéo <Tex>{"\\mathbf{x}"}</Tex> đi dọc theo một đường song song với <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex>: dù <Tex>{"\\mathbf{x}"}</Tex> dịch chuyển, hình chiếu <Tex>{"\\mathbf{x}_r"}</Tex> và đầu ra <Tex>{"\\mathbf{A}\\mathbf{x}"}</Tex> đứng yên tuyệt đối.</>,
    <>Chuyển sang <strong>Đủ hạng (Rank 2)</strong>: <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex> co về điểm 0 nên <Tex>{"\\mathbf{x}_r \\equiv \\mathbf{x}"}</Tex> khắp mọi nơi.</>,
  ],
  mlApplications: [
    {
      domain: "Fine-tuning LLM (LoRA)",
      title: "Thích nghi Hạng thấp (Low-Rank Adaptation)",
      formulaTex: "\\mathbf{W}' = \\mathbf{W}_0 + \\Delta\\mathbf{W}, \\quad \\operatorname{rank}(\\Delta\\mathbf{W}) = r \\ll d",
      description:
        "Nghiên cứu phát hiện sự thay đổi trọng số khi tinh chỉnh GPT/Llama nằm trong không gian con có hạng nội tại rất thấp (r = 8..16 trên 4096 chiều), giúp giảm 99.8% bộ nhớ huấn luyện!",
    },
    {
      domain: "Học Biểu diễn (Autoencoders)",
      title: "Nút cổ chai Số chiều & Lọc nhiễu (Denoising)",
      formulaTex: "\\mathbb{R}^{784} \\xrightarrow{\\text{Encoder}} \\mathbb{R}^{32} \\xrightarrow{\\text{Decoder}} \\mathbb{R}^{784}",
      description:
        "Ép dữ liệu đi qua tầng ẩn ít chiều buộc mạng giữ lại các hướng mang tín hiệu chính (tương tự Row space) và ném nhiễu ngẫu nhiên vào Null space.",
    },
    {
      domain: "Hệ gợi ý (Netflix / Spotify)",
      title: "Hoàn thiện Ma trận Đánh giá Hạng thấp (Matrix Completion)",
      formulaTex: "\\operatorname{rank}(\\mathbf{Y}) \\approx K \\ll \\min(M_{\\text{users}}, N_{\\text{items}})",
      description:
        "Dù có triệu bộ phim, sở thích con người chỉ phụ thuộc vài chục nhân tử ẩn độc lập — nhờ ma trận có hạng thấp nên ta điền được các ô chưa xem!",
    },
  ],
  exercises: [
    {
      title: "Tìm hạng, số khuyết và một cơ sở của Null(A)",
      level: "Cơ bản",
      formulaTex: "\\mathbf{A} = \\begin{bmatrix}1 & 2 & 3\\\\ 2 & 4 & 6\\end{bmatrix}",
      question: <>Tìm <Tex>{"\\operatorname{rank}(\\mathbf{A})"}</Tex>, <Tex>{"\\operatorname{nullity}(\\mathbf{A})"}</Tex> và một cơ sở gồm các vector độc lập của <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex>.</>,
      hint: <>Dòng 2 gấp đôi dòng 1 nên chỉ có 1 phương trình độc lập <Tex>{"x_1 + 2x_2 + 3x_3 = 0"}</Tex>.</>,
      steps: [
        <>Chỉ có 1 pivot tại cột 1 nên <Tex>{"\\operatorname{rank}(\\mathbf{A}) = 1"}</Tex> và <Tex>{"\\operatorname{nullity}(\\mathbf{A}) = 3 - 1 = 2"}</Tex>.</>,
        <>Đặt 2 biến tự do <Tex>{"x_2 = s,\\, x_3 = t \\implies x_1 = -2s - 3t"}</Tex>.</>,
        <>Viết dạng vector: <Tex>{"\\mathbf{x} = s(-2, 1, 0)^T + t(-3, 0, 1)^T"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\operatorname{rank}=1,\\; \\operatorname{nullity}=2"}</Tex>, cơ sở <Tex>{"\\operatorname{Null}(\\mathbf{A}) = \\{(-2,1,0)^T, (-3,0,1)^T\\}"}</Tex>.</>,
    },
    {
      title: "Kiểm tra điều kiện thuộc Không gian cột Col(A)",
      level: "Vận dụng",
      formulaTex: "\\mathbf{b} \\in \\operatorname{Col}(\\mathbf{A})",
      question: (
        <>
          Cho <Tex>{"\\mathbf{A}"}</Tex> có hai cột <Tex>{"\\mathbf{a}_1 = (1, 0, 1)^T"}</Tex>,{" "}
          <Tex>{"\\mathbf{a}_2 = (0, 1, 1)^T"}</Tex>. Hỏi <Tex>{"\\mathbf{b} = (2, 3, 5)^T"}</Tex> có thuộc{" "}
          <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex> không? Tìm phương trình của <Tex>{"\\operatorname{Null}(\\mathbf{A}^T)"}</Tex>.
        </>
      ),
      hint: <>Vector <Tex>{"\\mathbf{y} \\in \\operatorname{Null}(\\mathbf{A}^T)"}</Tex> vuông góc với mọi cột của <Tex>{"\\mathbf{A}"}</Tex>!</>,
      steps: [
        <>Dễ thấy <Tex>{"2\\mathbf{a}_1 + 3\\mathbf{a}_2 = (2, 3, 5)^T = \\mathbf{b}"}</Tex>, nên <Tex>{"\\mathbf{b} \\in \\operatorname{Col}(\\mathbf{A})"}</Tex> và <Tex>{"\\operatorname{rank}(\\mathbf{A})=2"}</Tex>.</>,
        <>Giải <Tex>{"\\mathbf{A}^T\\mathbf{y} = \\mathbf{0}"}</Tex>: <Tex>{"y_1 + y_3 = 0"}</Tex> và <Tex>{"y_2 + y_3 = 0 \\implies \\operatorname{Null}(\\mathbf{A}^T) = \\operatorname{Span}\\{(-1, -1, 1)^T\\}"}</Tex>.</>,
        <>Kiểm tra trực giao: <Tex>{"(-1,-1,1)\\cdot(2,3,5) = -2 - 3 + 5 = 0"}</Tex>!</>,
      ],
      answer: <><Tex>{"\\mathbf{b} \\in \\operatorname{Col}(\\mathbf{A})"}</Tex> và <Tex>{"\\operatorname{Null}(\\mathbf{A}^T) = \\operatorname{Span}\\{(-1,-1,1)^T\\} \\perp \\operatorname{Col}(\\mathbf{A})"}</Tex>.</>,
    },
    {
      title: "Tìm nghiệm có độ dài Euclid nhỏ nhất trong vô số nghiệm",
      level: "Nâng cao",
      formulaTex: "\\min \\|\\mathbf{x}\\|_2 \\;\\text{s.t.}\\; x_1 + 2x_2 = 5",
      question: <>Trong vô số nghiệm của phương trình <Tex>{"x_1 + 2x_2 = 5"}</Tex>, tìm nghiệm <Tex>{"\\mathbf{x}^*"}</Tex> gần gốc tọa độ nhất bằng định lý trực giao <Tex>{"\\operatorname{Row}(\\mathbf{A}) \\perp \\operatorname{Null}(\\mathbf{A})"}</Tex>.</>,
      hint: <>Nghiệm chuẩn nhỏ nhất phải nằm trên đường thẳng <Tex>{"\\operatorname{Row}(\\mathbf{A}) = \\operatorname{Span}\\{(1, 2)^T\\}"}</Tex>.</>,
      steps: [
        <>Vì <Tex>{"\\mathbf{x}^* \\in \\operatorname{Row}(\\mathbf{A})"}</Tex>, đặt <Tex>{"\\mathbf{x}^* = c(1, 2)^T = (c, 2c)^T"}</Tex>.</>,
        <>Thay vào phương trình <Tex>{"x_1 + 2x_2 = 5"}</Tex>: <Tex>{"c + 2(2c) = 5c = 5 \\implies c = 1"}</Tex>.</>,
      ],
      answer: <>Nghiệm có chuẩn nhỏ nhất là <Tex>{"\\mathbf{x}^* = (1, 2)^T"}</Tex> với <Tex>{"\\|\\mathbf{x}^*\\|_2 = \\sqrt{5}"}</Tex>.</>,
    },
    {
      title: "Đếm số lượng tham số tiết kiệm được nhờ phân rã hạng thấp",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{W}_{m\\times n} \\approx \\mathbf{B}_{m\\times r}\\mathbf{A}_{r\\times n}",
      question: (
        <>
          Một tầng chiếu trong LLM có ma trận trọng số cỡ <Tex>{"4096 \\times 4096"}</Tex> (<Tex>{"16{,}777{,}216"}</Tex>{" "}
          tham số). Nếu ta huấn luyện bản cập nhật hạng <Tex>{"r = 16"}</Tex> dưới dạng tích{" "}
          <Tex>{"\\mathbf{B}_{4096\\times 16}\\mathbf{A}_{16\\times 4096}"}</Tex>, ta cần huấn luyện bao nhiêu tham số và
          giảm được bao nhiêu phần trăm?
        </>
      ),
      hint: <>Tổng số phần tử của <Tex>{"\\mathbf{B}"}</Tex> và <Tex>{"\\mathbf{A}"}</Tex> là <Tex>{"4096\\times 16 + 16\\times 4096"}</Tex>.</>,
      steps: [
        <>Số tham số của LoRA: <Tex>{"2 \\times 4096 \\times 16 = 131{,}072"}</Tex> tham số.</>,
        <>Tỷ lệ so với ma trận gốc: <Tex>{"\\frac{131{,}072}{16{,}777{,}216} = \\frac{1}{128} \\approx 0.78\\%"}</Tex>.</>,
      ],
      answer: <>Chỉ cần <strong>131,072 tham số</strong> — giảm được <strong>99.22%</strong> bộ nhớ tham số cần huấn luyện!</>,
    },
  ],
  takeaways: [
    <>Hạng dòng luôn bằng hạng cột: <Tex>{"\\dim\\operatorname{Row}(\\mathbf{A}) = \\dim\\operatorname{Col}(\\mathbf{A}) = \\operatorname{rank}(\\mathbf{A})"}</Tex>.</>,
    <>Định lý Rank–Nullity: <Tex>{"\\operatorname{rank}(\\mathbf{A}) + \\operatorname{nullity}(\\mathbf{A}) = n"}</Tex> (số cột).</>,
    <>Trong <Tex>{"\\mathbb{R}^n"}</Tex>, <Tex>{"\\operatorname{Row}(\\mathbf{A}) \\perp \\operatorname{Null}(\\mathbf{A})"}</Tex>; trong <Tex>{"\\mathbb{R}^m"}</Tex>, <Tex>{"\\operatorname{Col}(\\mathbf{A}) \\perp \\operatorname{Null}(\\mathbf{A}^T)"}</Tex>.</>,
    <>Cơ sở của <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex> phải lấy từ các cột pivot của ma trận <Tex>{"\\mathbf{A}"}</Tex> gốc ban đầu.</>,
  ],
};

export default function Topic05Subspaces() {
  return <CompleteTopic data={data} />;
}
