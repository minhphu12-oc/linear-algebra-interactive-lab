"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { clamp, fmtNum, gramSchmidt2D, leastSquaresLine, type Vec2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  u2: {
    label: "Vector trực giao hóa u₂",
    desc: "Lấy a₂ trừ đi hình chiếu của nó lên q₁: loại bỏ toàn bộ phần trùng hướng với q₁!",
    live: "u2",
    color: GREEN,
  },
  q1: {
    label: "Vector trực chuẩn q₁",
    desc: "Hướng đầu tiên đã được chuẩn hóa về độ dài bằng 1.",
    live: "q1",
    color: ACCENT,
  },
  r12: {
    label: "Hệ số chiếu r₁₂ = q₁ᵀa₂",
    desc: "Độ dài thành phần của a₂ nằm dọc theo q₁ — xuất hiện ở góc trên phải của ma trận R.",
    live: "r12",
    color: PURPLE,
  },
  Q: {
    label: "Ma trận cột trực chuẩn Q",
    desc: "Thỏa QᵀQ = I, giúp việc giải phương trình không cần nghịch đảo phức tạp!",
    color: ACCENT,
  },
  R: {
    label: "Ma trận tam giác trên R",
    desc: "Chứa độ dài các vector trực giao trên đường chéo và các hệ số chiếu ở phía trên.",
    color: PURPLE,
  },
  xhat: {
    label: "Nghiệm bình phương tối thiểu x̂",
    desc: "Tạo ra điểm Ax̂ nằm trong Col(A) gần vector b nhất khi Ax = b vô nghiệm.",
    live: "ols",
    color: GREEN,
  },
  err: {
    label: "Vector phần dư e = b − Ax̂",
    desc: "Vuông góc với toàn bộ Col(A), nghĩa là Aᵀ(b − Ax̂) = 0!",
    live: "err",
    color: CORAL,
  },
};

function GramSchmidtAndOlsLab() {
  const store = useLiveStore();
  const [tab, setTab] = useState<"gs" | "ols">("gs");
  const [a1, setA1] = useState<Vec2>([3.0, 1.0]);
  const [a2, setA2] = useState<Vec2>([1.5, 3.0]);
  const [gsStep, setGsStep] = useState<1 | 2 | 3>(3);

  const [pts, setPts] = useState<Vec2[]>([
    [-2.5, -1.2],
    [-1.0, 0.4],
    [0.5, 0.8],
    [2.0, 2.5],
    [3.0, 2.6],
  ]);

  const svgRef = useRef<SVGSVGElement>(null);
  const dragGs = useRef<"a1" | "a2" | null>(null);

  const gs = useMemo(() => gramSchmidt2D(a1, a2), [a1, a2]);
  const ols = useMemo(() => leastSquaresLine(pts), [pts]);

  useEffect(() => {
    store.setValues({
      q1: `(${fmtNum(gs.q1[0])}, ${fmtNum(gs.q1[1])})`,
      u2: `(${fmtNum(gs.u2[0])}, ${fmtNum(gs.u2[1])})`,
      r12: fmtNum(gs.R[0][1], 2),
      ols: ols ? `ŷ = ${fmtNum(ols.w1)}x + ${fmtNum(ols.w0)}` : "—",
      err: ols ? fmtNum(ols.residualNorm, 3) : "—",
    });
  }, [store, gs, ols]);

  const VB = 380;
  const O = 190;
  const K = 42;
  const sx = (x: number) => O + x * K;
  const sy = (y: number) => O - y * K;

  const readCoord = (e: React.PointerEvent): Vec2 => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VB;
    const py = ((e.clientY - r.top) / r.height) * VB;
    return [
      Math.round(clamp((px - O) / K, -3.8, 3.8) * 4) / 4,
      Math.round(clamp((O - py) / K, -3.8, 3.8) * 4) / 4,
    ];
  };

  return (
    <LabShell
      code="LAB 06"
      title="Trực giao hóa Gram–Schmidt (A = QR) & Chiếu Bình phương tối thiểu"
      badge={
        tab === "gs" ? (
          <span className="rounded-full bg-green/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-green">
            q₁ · q₂ = 0 (90°)
          </span>
        ) : (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
            ‖Ax̂ − b‖₂ = {ols ? fmtNum(ols.residualNorm) : "—"}
          </span>
        )
      }
      hint={tab === "gs" ? "Kéo hai vector gốc a₁, a₂ (mờ) để xem hệ trục vuông góc chuẩn hóa q₁, q₂ (vòng tròn bán kính 1)" : "Click lên mặt phẳng để thêm điểm dữ liệu cho bài toán hệ vô nghiệm Ax ≈ b"}
      toolbar={
        tab === "gs" ? (
          <>
            <LabButton variant={gsStep === 1 ? "primary" : "ghost"} onClick={() => setGsStep(1)}>B1: Chuẩn hóa q₁</LabButton>
            <LabButton variant={gsStep === 2 ? "primary" : "ghost"} onClick={() => setGsStep(2)}>B2: Khử chiếu u₂</LabButton>
            <LabButton variant={gsStep === 3 ? "primary" : "ghost"} onClick={() => setGsStep(3)}>B3: Hệ trực chuẩn {`{q₁, q₂}`}</LabButton>
          </>
        ) : (
          <>
            <LabButton onClick={() => setPts([[-2.5, -1.2], [-1, 0.4], [0.5, 0.8], [2, 2.5], [3, 2.6]])}>↺ Mẫu chuẩn</LabButton>
            <LabButton onClick={() => setPts([])}>Xóa điểm</LabButton>
          </>
        )
      }
      controls={
        <>
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "gs", label: "Gram–Schmidt & QR" },
              { value: "ols", label: "Least Squares Ax ≈ b" },
            ]}
          />
          {tab === "gs" ? (
            <div className="px-2 pt-1 text-xs leading-relaxed text-muted">
              Ma trận tam giác trên <Tex>{"\\mathbf{R}"}</Tex> hiện tại:
              <div className="mt-2 rounded-xl border border-line bg-paper p-2.5 text-center font-mono text-ink">
                [{fmtNum(gs.R[0][0])}, {fmtNum(gs.R[0][1])}; 0, {fmtNum(gs.R[1][1])}]
              </div>
            </div>
          ) : (
            <p className="px-2 pt-1 text-xs leading-relaxed text-muted">
              Với <Tex>{"N > 2"}</Tex> điểm không thẳng hàng, hệ <Tex>{"w_0 + w_1 x_i = y_i"}</Tex> chắc chắn{" "}
              <strong>vô nghiệm</strong>! Hình chiếu vuông góc của <Tex>{"\\mathbf{y}"}</Tex> lên{" "}
              <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex> cho ta đường thẳng tốt nhất.
            </p>
          )}
        </>
      }
      stats={
        tab === "gs"
          ? [
              { label: "q₁ (đơn vị)", value: `(${fmtNum(gs.q1[0])}, ${fmtNum(gs.q1[1])})`, tok: "q1", color: ACCENT },
              { label: "r₁₂ = q₁ᵀa₂", value: fmtNum(gs.R[0][1], 2), tok: "r12", color: PURPLE },
              { label: "u₂ = a₂ − r₁₂q₁", value: `(${fmtNum(gs.u2[0])}, ${fmtNum(gs.u2[1])})`, tok: "u2", color: GREEN },
              { label: "q₂ (đơn vị ⊥ q₁)", value: `(${fmtNum(gs.q2[0])}, ${fmtNum(gs.q2[1])})`, color: CORAL },
            ]
          : [
              { label: "Số phương trình N", value: `${pts.length} dòng (2 ẩn)` },
              { label: "Nghiệm chiếu x̂", value: ols ? `(${fmtNum(ols.w0)}, ${fmtNum(ols.w1)})` : "—", tok: "xhat", color: GREEN },
              { label: "Độ dài phần dư ‖e‖₂", value: ols ? fmtNum(ols.residualNorm, 3) : "—", tok: "err", color: CORAL },
            ]
      }
    >
      {tab === "gs" ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB} ${VB}`}
          className="block aspect-square w-full touch-none select-none"
          onPointerMove={(e) => {
            if (!dragGs.current) return;
            const c = readCoord(e);
            if (dragGs.current === "a1") setA1(c);
            else setA2(c);
          }}
          onPointerUp={() => { dragGs.current = null; }}
          onPointerCancel={() => { dragGs.current = null; }}
        >
          {Array.from({ length: 9 }, (_, i) => i - 4).map((k) => (
            <g key={k}>
              <line x1={sx(k)} y1={14} x2={sx(k)} y2={VB - 14} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
              <line x1={14} y1={sy(k)} x2={VB - 14} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
            </g>
          ))}

          {/* Unit circle radius 1 */}
          <circle cx={O} cy={O} r={K} fill="none" stroke="var(--muted)" strokeDasharray="3 3" strokeOpacity={0.5} />

          {/* Raw vectors a1, a2 */}
          <line x1={O} y1={O} x2={sx(a1[0])} y2={sy(a1[1])} stroke="var(--accent)" strokeOpacity={0.35} strokeWidth={2.2} />
          <line x1={O} y1={O} x2={sx(a2[0])} y2={sy(a2[1])} stroke="var(--coral)" strokeOpacity={0.35} strokeWidth={2.2} />

          {/* Step 2: projection & orthogonal u2 */}
          {gsStep >= 2 && (
            <g>
              <line x1={sx(a2[0])} y1={sy(a2[1])} x2={sx(gs.projA2[0])} y2={sy(gs.projA2[1])} stroke="var(--purple)" strokeDasharray="4 3" strokeWidth={1.7} />
              <line x1={O} y1={O} x2={sx(gs.u2[0])} y2={sy(gs.u2[1])} stroke="var(--green)" strokeWidth={2.4} strokeDasharray="5 3" />
              <text x={sx(gs.u2[0]) + 6} y={sy(gs.u2[1]) - 5} className="fill-green font-mono text-[10px] font-semibold">u₂</text>
            </g>
          )}

          {/* Step 1+: unit q1 */}
          <line x1={O} y1={O} x2={sx(gs.q1[0])} y2={sy(gs.q1[1])} stroke="var(--accent)" strokeWidth={3.5} />
          <text x={sx(gs.q1[0]) + 6} y={sy(gs.q1[1]) + 12} className="fill-accent font-mono text-[11px] font-bold">q₁</text>

          {/* Step 3: unit q2 */}
          {gsStep >= 3 && (
            <g>
              <line x1={O} y1={O} x2={sx(gs.q2[0])} y2={sy(gs.q2[1])} stroke="var(--coral)" strokeWidth={3.5} />
              <text x={sx(gs.q2[0]) + 6} y={sy(gs.q2[1]) - 6} className="fill-coral font-mono text-[11px] font-bold">q₂</text>
            </g>
          )}

          {/* Draggable handles for a1 and a2 */}
          <circle
            cx={sx(a1[0])}
            cy={sy(a1[1])}
            r={6.5}
            fill="var(--accent)"
            stroke="var(--surface)"
            strokeWidth={2}
            className="cursor-grab"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              dragGs.current = "a1";
            }}
          />
          <text x={sx(a1[0]) + 8} y={sy(a1[1]) - 6} className="fill-ink-2 font-mono text-[10.5px]">a₁</text>

          <circle
            cx={sx(a2[0])}
            cy={sy(a2[1])}
            r={6.5}
            fill="var(--coral)"
            stroke="var(--surface)"
            strokeWidth={2}
            className="cursor-grab"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              dragGs.current = "a2";
            }}
          />
          <text x={sx(a2[0]) + 8} y={sy(a2[1]) - 6} className="fill-ink-2 font-mono text-[10.5px]">a₂</text>
        </svg>
      ) : (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB} ${VB}`}
          className="block aspect-square w-full cursor-crosshair select-none"
          onPointerDown={(e) => {
            const c = readCoord(e);
            setPts((ps) => [...ps, c]);
          }}
        >
          {Array.from({ length: 9 }, (_, i) => i - 4).map((k) => (
            <g key={k}>
              <line x1={sx(k)} y1={14} x2={sx(k)} y2={VB - 14} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
              <line x1={14} y1={sy(k)} x2={VB - 14} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.3 : 0.7} />
            </g>
          ))}

          {ols && (
            <>
              {pts.map(([px, py], idx) => (
                <line
                  key={idx}
                  x1={sx(px)}
                  y1={sy(py)}
                  x2={sx(px)}
                  y2={sy(ols.w0 + ols.w1 * px)}
                  stroke="var(--coral)"
                  strokeWidth={1.6}
                  strokeDasharray="3 3"
                />
              ))}
              <line
                x1={sx(-4)}
                y1={sy(ols.w0 - 4 * ols.w1)}
                x2={sx(4)}
                y2={sy(ols.w0 + 4 * ols.w1)}
                stroke="var(--accent)"
                strokeWidth={2.6}
              />
            </>
          )}

          {pts.map(([px, py], idx) => (
            <circle key={idx} cx={sx(px)} cy={sy(py)} r={5.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2} />
          ))}
        </svg>
      )}
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "truc-giao-binh-phuong-toi-thieu",
  intuition: (
    <>
      <P>
        Làm việc trên một hệ cơ sở xiên giống như đọc bản đồ có các con phố cắt nhau chéo góc — muốn tìm tọa độ phải giải
        hệ phương trình vất vả. Ngược lại, trên một <strong>cơ sở trực chuẩn (Orthonormal Basis)</strong>{" "}
        <Tex>{"\\{\\mathbf{q}_1, \\dots, \\mathbf{q}_k\\}"}</Tex> nơi các trục đôi một vuông góc và dài bằng 1, tọa độ
        thứ <Tex>{"i"}</Tex> chỉ là một tích vô hướng đơn giản <Tex>{"c_i = \\mathbf{q}_i^T\\mathbf{x}"}</Tex>!
      </P>
      <P>
        Quy trình <strong>Gram–Schmidt</strong> giúp nắn mọi bộ cơ sở xiên thành cơ sở trực chuẩn (sinh ra phân tích{" "}
        <Tex>{"\\mathbf{A} = \\mathbf{Q}\\mathbf{R}"}</Tex>); đồng thời nguyên lý <strong>hình chiếu vuông góc lên không
        gian con</strong> giải quyết trọn vẹn bài toán hệ phương trình quá xác định vô nghiệm{" "}
        <Tex>{"\\mathbf{A}\\mathbf{x} \\approx \\mathbf{b}"}</Tex> trong đời thực.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Ma trận Trực giao Q (QᵀQ = I ⇔ Q⁻¹ = Qᵀ)",
      tex: "\\|\\mathbf{Q}\\mathbf{x}\\|_2 = \\|\\mathbf{x}\\|_2, \\quad (\\mathbf{Q}\\mathbf{x})\\cdot(\\mathbf{Q}\\mathbf{y}) = \\mathbf{x}\\cdot\\mathbf{y}",
      body: "Ma trận có các cột trực chuẩn giữ nguyên hoàn toàn độ dài và góc của mọi vector — nghịch đảo của nó miễn phí chỉ bằng phép chuyển vị Qᵀ!",
    },
    {
      title: "Quy trình Trực giao hóa Gram–Schmidt & Phân tích A = QR",
      tex: "\\mathbf{u}_k = \\mathbf{a}_k - \\sum_{j=1}^{k-1}(\\mathbf{q}_j^T\\mathbf{a}_k)\\mathbf{q}_j, \\qquad \\mathbf{q}_k = \\frac{\\mathbf{u}_k}{\\|\\mathbf{u}_k\\|_2}",
      body: "Ở mỗi bước k, ta lấy vector mới a_k trừ đi hình chiếu của nó lên tất cả các hướng trực chuẩn đã xây trước đó để giữ lại phần hoàn toàn mới (vuông góc).",
    },
    {
      title: "Ma trận Chiếu Vuông góc lên Không gian con: P = A(AᵀA)⁻¹Aᵀ",
      tex: "\\mathbf{P}^2 = \\mathbf{P} \\;(\\text{lũy đẳng}), \\qquad \\mathbf{P}^T = \\mathbf{P} \\;(\\text{đối xứng})",
      body: "Chiếu một điểm lên mặt phẳng lần thứ nhất đã nằm sẵn trên mặt phẳng rồi, nên chiếu thêm lần hai không đổi gì nữa: P² = P!",
    },
    {
      title: "Giải Bình phương Tối thiểu ổn định bằng QR: Rx̂ = Qᵀb",
      tex: "\\mathbf{A}^T\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^T\\mathbf{b} \\implies \\mathbf{R}\\hat{\\mathbf{x}} = \\mathbf{Q}^T\\mathbf{b}",
      body: "Tính AᵀA làm bình phương số điều kiện κ(AᵀA) = κ(A)² gây mất chữ số có nghĩa; thay A = QR đưa về hệ tam giác trên Rx̂ = Qᵀb cực kỳ chính xác!",
    },
  ],
  formulas: [
    {
      title: "Trực giao hóa Gram–Schmidt & Phân tích A = Q·R",
      caption: "Bấm lần lượt B1 → B2 → B3 trên Lab 06 để xem u₂ được gọt vuông góc từ a₂ như thế nào",
      tex: "\\tok{u2}{\\mathbf{u}_2} = \\mathbf{a}_2 - (\\tok{r12}{\\mathbf{q}_1^T\\mathbf{a}_2})\\tok{q1}{\\mathbf{q}_1}, \\qquad \\mathbf{A} = \\tok{Q}{\\mathbf{Q}}\\,\\tok{R}{\\mathbf{R}}",
      tokens,
      why: [
        {
          question: <>Tại sao trong công thức Gram–Schmidt <Tex>{"\\mathbf{u}_2 = \\mathbf{a}_2 - (\\mathbf{q}_1^T\\mathbf{a}_2)\\mathbf{q}_1"}</Tex> lại không còn mẫu số <Tex>{"\\|\\mathbf{q}_1\\|_2^2"}</Tex> nữa?</>,
          answer: (
            <>
              Vì ở bước 1 ta đã <strong>chuẩn hóa</strong> <Tex>{"\\mathbf{q}_1 = \\mathbf{a}_1 / \\|\\mathbf{a}_1\\|_2"}</Tex>{" "}
              có độ dài bằng 1 (<Tex>{"\\|\\mathbf{q}_1\\|_2^2 = 1"}</Tex>)! Nhờ làm việc với các vector đơn vị, mọi công
              thức hình chiếu và tọa độ đều rũ bỏ hoàn toàn các mẫu số rườm rà.
            </>
          ),
        },
        {
          question: <>Tại sao ma trận <Tex>{"\\mathbf{R}"}</Tex> trong phân tích <Tex>{"\\mathbf{A} = \\mathbf{Q}\\mathbf{R}"}</Tex> lại luôn là ma trận <strong>tam giác trên</strong>?</>,
          answer: (
            <>
              Vì vector <Tex>{"\\mathbf{a}_k"}</Tex> chỉ được biểu diễn theo <Tex>{"\\mathbf{q}_1, \\dots, \\mathbf{q}_k"}</Tex>{" "}
              (nó đã vuông góc với mọi <Tex>{"\\mathbf{q}_i"}</Tex> có <Tex>{"i > k"}</Tex> được xây dựng sau nó!). Do đó{" "}
              <Tex>{"r_{ik} = \\mathbf{q}_i^T\\mathbf{a}_k = 0"}</Tex> với mọi <Tex>{"i > k"}</Tex>.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tính tay QR",
          title: "Trực giao hóa Gram–Schmidt tìm A = QR cho hai cột",
          scenario: <>Tìm phân tích <Tex>{"\\mathbf{A} = \\mathbf{Q}\\mathbf{R}"}</Tex> cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}3 & 2\\\\ 0 & 4\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <>Cột 1: <Tex>{"r_{11} = \\|(3,0)\\|_2 = 3 \\implies \\mathbf{q}_1 = (1, 0)^T"}</Tex>.</>,
            <>Cột 2: hệ số chiếu <Tex>{"r_{12} = \\mathbf{q}_1^T\\mathbf{a}_2 = 1(2)+0(4) = 2"}</Tex>; khử chiếu <Tex>{"\\mathbf{u}_2 = (2,4)^T - 2(1,0)^T = (0, 4)^T"}</Tex>.</>,
            <>Chuẩn hóa: <Tex>{"r_{22} = \\|\\mathbf{u}_2\\|_2 = 4 \\implies \\mathbf{q}_2 = (0, 1)^T"}</Tex>.</>,
          ],
          result: <><Tex>{"\\mathbf{Q} = \\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}"}</Tex> và <Tex>{"\\mathbf{R} = \\begin{bmatrix}3&2\\\\0&4\\end{bmatrix}"}</Tex>.</>,
        },
        {
          tag: "Cơ sở 3 chiều",
          title: "Trực chuẩn hóa hai vector trong ℝ³",
          scenario: <>Cho <Tex>{"\\mathbf{a}_1 = (1, 2, 2)^T"}</Tex> và <Tex>{"\\mathbf{a}_2 = (1, 1, -2)^T"}</Tex>.</>,
          steps: [
            <>Chuẩn hóa <Tex>{"\\mathbf{a}_1"}</Tex>: <Tex>{"\\|\\mathbf{a}_1\\|_2 = 3 \\implies \\mathbf{q}_1 = \\frac{1}{3}(1, 2, 2)^T"}</Tex>.</>,
            <>Tính <Tex>{"\\mathbf{q}_1^T\\mathbf{a}_2 = \\frac{1}{3}(1 + 2 - 4) = -\\frac{1}{3}"}</Tex> (chỉ lệch nhẹ khỏi góc vuông).</>,
            <>Khử chiếu: <Tex>{"\\mathbf{u}_2 = (1,1,-2)^T - (-\\frac{1}{3})\\frac{1}{3}(1,2,2)^T = \\frac{1}{9}(10, 11, -16)^T"}</Tex> rồi chia cho chuẩn để được <Tex>{"\\mathbf{q}_2"}</Tex>.</>,
          ],
          result: <>Kiểm tra tích vô hướng <Tex>{"(1,2,2)\\cdot(10,11,-16) = 10 + 22 - 32 = 0"}</Tex> (vuông góc chính xác!).</>,
        },
      ],
    },
    {
      title: "Phương trình Chuẩn Hình học (Normal Equations) cho Bình phương Tối thiểu",
      caption: "Gọi là 'Normal' (Pháp tuyến) vì vector sai số b − Ax̂ vuông góc với toàn bộ không gian cột Col(A)!",
      tex: "\\mathbf{A}^T(\\underbrace{\\mathbf{b} - \\mathbf{A}\\tok{xhat}{\\hat{\\mathbf{x}}}}_{\\tok{err}{\\mathbf{e} \\perp \\operatorname{Col}(\\mathbf{A})}}) = \\mathbf{0} \\;\\Longleftrightarrow\\; \\mathbf{A}^T\\mathbf{A}\\tok{xhat}{\\hat{\\mathbf{x}}} = \\mathbf{A}^T\\mathbf{b}",
      tokens,
      why: [
        {
          question: <>Tại sao không cần dùng đạo hàm giải tích mà chỉ cần hình học Đại số tuyến tính là rút ra ngay phương trình chuẩn <Tex>{"\\mathbf{A}^T\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^T\\mathbf{b}"}</Tex>?</>,
          answer: (
            <>
              Tập mọi đầu ra khả dĩ <Tex>{"\\{\\mathbf{A}\\mathbf{x}\\}"}</Tex> chính là mặt phẳng con{" "}
              <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex>. Khi <Tex>{"\\mathbf{b}"}</Tex> nằm lơ lửng ngoài mặt phẳng
              đó, điểm <Tex>{"\\mathbf{A}\\hat{\\mathbf{x}}"}</Tex> gần <Tex>{"\\mathbf{b}"}</Tex> nhất theo định lý
              Pythagoras chính là <strong>chân đường vuông góc</strong> hạ từ <Tex>{"\\mathbf{b}"}</Tex> xuống{" "}
              <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex>! Nghĩa là phần dư{" "}
              <Tex>{"\\mathbf{b} - \\mathbf{A}\\hat{\\mathbf{x}}"}</Tex> vuông góc với mọi cột của <Tex>{"\\mathbf{A}"}</Tex>,
              hay <Tex>{"\\mathbf{A}^T(\\mathbf{b} - \\mathbf{A}\\hat{\\mathbf{x}}) = \\mathbf{0}"}</Tex>!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Hệ vô nghiệm 3×2",
          title: "Giải gần đúng hệ 3 phương trình 1 ẩn x = 2, x = 3, x = 7",
          scenario: <>Tìm <Tex>{"\\hat{x}"}</Tex> tốt nhất cho hệ mâu thuẫn <Tex>{"\\begin{bmatrix}1\\\\1\\\\1\\end{bmatrix}x \\approx \\begin{bmatrix}2\\\\3\\\\7\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <>Ta có <Tex>{"\\mathbf{A} = [1, 1, 1]^T"}</Tex> và <Tex>{"\\mathbf{b} = [2, 3, 7]^T"}</Tex>.</>,
            <>Tính <Tex>{"\\mathbf{A}^T\\mathbf{A} = 3"}</Tex> và <Tex>{"\\mathbf{A}^T\\mathbf{b} = 2 + 3 + 7 = 12"}</Tex>.</>,
            <>Giải phương trình chuẩn: <Tex>{"3\\hat{x} = 12 \\implies \\hat{x} = 4"}</Tex>; hình chiếu <Tex>{"\\hat{\\mathbf{b}} = [4, 4, 4]^T"}</Tex>.</>,
          ],
          result: <>Nghiệm bình phương tối thiểu <Tex>{"\\hat{x} = 4"}</Tex>, phần dư <Tex>{"\\mathbf{e} = [-2, -1, 3]^T"}</Tex> vuông góc với <Tex>{"[1,1,1]^T"}</Tex>!</>,
        },
        {
          tag: "Ma trận chiếu P",
          title: "Xây dựng ma trận chiếu vuông góc lên đường thẳng a = (1, 2)ᵀ",
          scenario: <>Tính ma trận chiếu <Tex>{"\\mathbf{P} = \\mathbf{a}(\\mathbf{a}^T\\mathbf{a})^{-1}\\mathbf{a}^T"}</Tex> và kiểm chứng <Tex>{"\\mathbf{P}^2 = \\mathbf{P}"}</Tex>.</>,
          steps: [
            <>Ta có <Tex>{"\\mathbf{a}^T\\mathbf{a} = 5"}</Tex> và tích ngoài <Tex>{"\\mathbf{a}\\mathbf{a}^T = \\begin{bmatrix}1 & 2\\\\ 2 & 4\\end{bmatrix}"}</Tex>.</>,
            <>Suy ra <Tex>{"\\mathbf{P} = \\frac{1}{5}\\begin{bmatrix}1 & 2\\\\ 2 & 4\\end{bmatrix}"}</Tex>; nhân thử <Tex>{"\\mathbf{P}^2 = \\frac{1}{25}\\begin{bmatrix}5 & 10\\\\ 10 & 20\\end{bmatrix} = \\mathbf{P}"}</Tex>.</>,
          ],
          result: <>Ma trận chiếu <Tex>{"\\mathbf{P}"}</Tex> đối xứng, lũy đẳng (<Tex>{"\\mathbf{P}^2=\\mathbf{P}"}</Tex>) và có <Tex>{"\\operatorname{trace}(\\mathbf{P}) = \\frac{1+4}{5} = 1 = \\dim(\\text{đường thẳng})"}</Tex>!</>,
        },
      ],
    },
  ],
  lab: <GramSchmidtAndOlsLab />,
  experiments: [
    <>Ở tab <strong>Gram–Schmidt</strong>, bấm lần lượt <strong>B1 → B2 → B3</strong>: quan sát hình chiếu tím <Tex>{"r_{12}\\mathbf{q}_1"}</Tex> bị cắt bỏ khỏi <Tex>{"\\mathbf{a}_2"}</Tex> để tạo thành <Tex>{"\\mathbf{u}_2 \\perp \\mathbf{q}_1"}</Tex>.</>,
    <>Kéo <Tex>{"\\mathbf{a}_2"}</Tex> đi sang góc tù so với <Tex>{"\\mathbf{a}_1"}</Tex>: xem phần tử <Tex>{"r_{12}"}</Tex> trong ma trận <Tex>{"\\mathbf{R}"}</Tex> đổi sang dấu âm trong khi <Tex>{"\\mathbf{q}_1, \\mathbf{q}_2"}</Tex> vẫn giữ góc vuông 90°.</>,
    <>Chuyển sang tab <strong>Least Squares Ax ≈ b</strong>: click thêm vài điểm dữ liệu và xem đường thẳng xanh tự động cân bằng các đoạn phần dư đỏ.</>,
  ],
  mlApplications: [
    {
      domain: "Scikit-learn & NumPy",
      title: "Bộ giải LinearRegression dựa trên Phân tích QR / SVD",
      formulaTex: "\\mathbf{X} = \\mathbf{Q}\\mathbf{R} \\implies \\mathbf{R}\\hat{\\mathbf{w}} = \\mathbf{Q}^T\\mathbf{y}",
      description:
        "Bên dưới hàm LinearRegression().fit(X, y), thư viện không bao giờ tính trực tiếp (XᵀX)⁻¹ mà dùng phân tích trực giao để không bị tràn sai số khi các đặc trưng tương quan mạnh.",
    },
    {
      domain: "Khởi tạo Mạng Neural Sâu",
      title: "Orthogonal Weight Initialization (Saxe et al.)",
      formulaTex: "\\mathbf{W}^T\\mathbf{W} = \\mathbf{I} \\implies \\|\\mathbf{W}\\mathbf{h}\\|_2 = \\|\\mathbf{h}\\|_2",
      description:
        "Khởi tạo ma trận trọng số trực giao bằng phân tích QR trên ma trận Gauss ngẫu nhiên giúp tín hiệu và đạo hàm đi qua hàng chục tầng RNN/MLP mà không bị nổ hay triệt tiêu!",
    },
    {
      domain: "Tính Trị riêng Lớn",
      title: "Thuật toán Lặp QR (QR Algorithm)",
      formulaTex: "\\mathbf{A}_k = \\mathbf{Q}_k\\mathbf{R}_k \\implies \\mathbf{A}_{k+1} = \\mathbf{R}_k\\mathbf{Q}_k",
      description:
        "Lặp đi lặp lại việc phân tích QR rồi nhân đảo thứ tự RQ chính là thuật toán tiêu chuẩn vàng để máy tính tìm toàn bộ trị riêng của ma trận cỡ hàng nghìn!",
    },
  ],
  exercises: [
    {
      title: "Kiểm tra ma trận trực giao và tìm nghịch đảo tức thì",
      level: "Cơ bản",
      formulaTex: "\\mathbf{Q}^{-1} = \\mathbf{Q}^T",
      question: (
        <>
          Cho <Tex>{"\\mathbf{Q} = \\frac{1}{\\sqrt{2}}\\begin{bmatrix}1 & -1\\\\ 1 & 1\\end{bmatrix}"}</Tex>. Chứng minh{" "}
          <Tex>{"\\mathbf{Q}"}</Tex> là ma trận trực giao và giải hệ <Tex>{"\\mathbf{Q}\\mathbf{x} = [\\sqrt{2},\\, 0]^T"}</Tex>{" "}
          không cần khử Gauss.
        </>
      ),
      hint: <>Tính <Tex>{"\\mathbf{Q}^T\\mathbf{Q}"}</Tex> rồi nhân <Tex>{"\\mathbf{x} = \\mathbf{Q}^T\\mathbf{b}"}</Tex>.</>,
      steps: [
        <>Ta có <Tex>{"\\mathbf{Q}^T\\mathbf{Q} = \\frac{1}{2}\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix}\\begin{bmatrix}1&-1\\\\1&1\\end{bmatrix} = \\frac{1}{2}\\begin{bmatrix}2&0\\\\0&2\\end{bmatrix} = \\mathbf{I}"}</Tex>.</>,
        <>Vì <Tex>{"\\mathbf{Q}^{-1} = \\mathbf{Q}^T"}</Tex>, ta nhân luôn: <Tex>{"\\mathbf{x} = \\frac{1}{\\sqrt{2}}\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix}\\begin{bmatrix}\\sqrt{2}\\\\0\\end{bmatrix} = \\begin{bmatrix}1\\\\-1\\end{bmatrix}"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\mathbf{Q}"}</Tex> trực giao và nghiệm là <Tex>{"\\mathbf{x} = (1, -1)^T"}</Tex>.</>,
    },
    {
      title: "Thực hiện Gram–Schmidt cho hai cột trong ℝ³",
      level: "Vận dụng",
      formulaTex: "\\mathbf{A} = \\mathbf{Q}\\mathbf{R}",
      question: (
        <>
          Áp dụng Gram–Schmidt tìm <Tex>{"\\mathbf{Q}"}</Tex> và <Tex>{"\\mathbf{R}"}</Tex> cho ma trận{" "}
          <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 1\\\\ 0 & 1\\\\ 1 & 1\\end{bmatrix}"}</Tex>.
        </>
      ),
      hint: <>Tính <Tex>{"\\|\\mathbf{a}_1\\|_2 = \\sqrt{2}"}</Tex> trước.</>,
      steps: [
        <>Cột 1: <Tex>{"r_{11} = \\sqrt{2} \\implies \\mathbf{q}_1 = \\frac{1}{\\sqrt{2}}(1, 0, 1)^T"}</Tex>.</>,
        <>Hệ số chiếu <Tex>{"r_{12} = \\mathbf{q}_1^T\\mathbf{a}_2 = \\frac{1}{\\sqrt{2}}(1 + 0 + 1) = \\sqrt{2}"}</Tex>.</>,
        <>Khử chiếu: <Tex>{"\\mathbf{u}_2 = (1,1,1)^T - \\sqrt{2}\\cdot\\frac{1}{\\sqrt{2}}(1,0,1)^T = (0, 1, 0)^T"}</Tex> (đã có chuẩn <Tex>{"r_{22}=1"}</Tex> nên <Tex>{"\\mathbf{q}_2 = (0,1,0)^T"}</Tex>).</>,
      ],
      answer: <><Tex>{"\\mathbf{Q} = \\begin{bmatrix}1/\\sqrt{2} & 0\\\\ 0 & 1\\\\ 1/\\sqrt{2} & 0\\end{bmatrix}"}</Tex> và <Tex>{"\\mathbf{R} = \\begin{bmatrix}\\sqrt{2} & \\sqrt{2}\\\\ 0 & 1\\end{bmatrix}"}</Tex>.</>,
    },
    {
      title: "Chứng minh I − P là ma trận chiếu lên phần bù trực giao Null(Aᵀ)",
      level: "Nâng cao",
      formulaTex: "(\\mathbf{I} - \\mathbf{P})^2 = \\mathbf{I} - \\mathbf{P}",
      question: (
        <>
          Nếu <Tex>{"\\mathbf{P}"}</Tex> đối xứng và lũy đẳng (<Tex>{"\\mathbf{P}^T=\\mathbf{P},\\, \\mathbf{P}^2=\\mathbf{P}"}</Tex>
          ), hãy chứng minh <Tex>{"\\mathbf{I} - \\mathbf{P}"}</Tex> cũng là một ma trận chiếu vuông góc và{" "}
          <Tex>{"(\\mathbf{P}\\mathbf{b}) \\perp ((\\mathbf{I}-\\mathbf{P})\\mathbf{b})"}</Tex>.
        </>
      ),
      hint: <>Khai triển <Tex>{"(\\mathbf{I}-\\mathbf{P})(\\mathbf{I}-\\mathbf{P})"}</Tex> và tính tích vô hướng <Tex>{"(\\mathbf{P}\\mathbf{b})^T(\\mathbf{I}-\\mathbf{P})\\mathbf{b}"}</Tex>.</>,
      steps: [
        <>Ta có <Tex>{"(\\mathbf{I}-\\mathbf{P})^T = \\mathbf{I}-\\mathbf{P}^T = \\mathbf{I}-\\mathbf{P}"}</Tex> và <Tex>{"(\\mathbf{I}-\\mathbf{P})^2 = \\mathbf{I} - 2\\mathbf{P} + \\mathbf{P}^2 = \\mathbf{I} - \\mathbf{P}"}</Tex>.</>,
        <>Xét tích vô hướng: <Tex>{"(\\mathbf{P}\\mathbf{b})^T(\\mathbf{I}-\\mathbf{P})\\mathbf{b} = \\mathbf{b}^T\\mathbf{P}^T(\\mathbf{I}-\\mathbf{P})\\mathbf{b} = \\mathbf{b}^T(\\mathbf{P} - \\mathbf{P}^2)\\mathbf{b} = 0"}</Tex>!</>,
      ],
      answer: <><Tex>{"\\mathbf{P}\\mathbf{b}"}</Tex> là hình chiếu lên <Tex>{"\\operatorname{Col}(\\mathbf{A})"}</Tex>, còn <Tex>{"(\\mathbf{I}-\\mathbf{P})\\mathbf{b}"}</Tex> chính là vector phần dư chiếu lên <Tex>{"\\operatorname{Null}(\\mathbf{A}^T)"}</Tex>.</>,
    },
    {
      title: "Giải bài toán Bình phương tối thiểu bằng phân tích A = QR đã tìm ở Bài 02",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{R}\\hat{\\mathbf{x}} = \\mathbf{Q}^T\\mathbf{b}",
      question: (
        <>
          Sử dụng phân tích <Tex>{"\\mathbf{A} = \\mathbf{Q}\\mathbf{R}"}</Tex> ở Bài 02, hãy tìm nghiệm bình phương tối
          thiểu <Tex>{"\\hat{\\mathbf{x}}"}</Tex> cho hệ vô nghiệm <Tex>{"\\mathbf{A}\\mathbf{x} \\approx [2, 3, 4]^T"}</Tex>.
        </>
      ),
      hint: <>Tính <Tex>{"\\mathbf{Q}^T\\mathbf{b}"}</Tex> rồi thế ngược trên ma trận tam giác trên <Tex>{"\\mathbf{R}"}</Tex>.</>,
      steps: [
        <>Tính <Tex>{"\\mathbf{Q}^T\\mathbf{b} = \\begin{bmatrix}1/\\sqrt{2} & 0 & 1/\\sqrt{2}\\\\ 0 & 1 & 0\\end{bmatrix}\\begin{bmatrix}2\\\\3\\\\4\\end{bmatrix} = \\begin{bmatrix}6/\\sqrt{2}\\\\ 3\\end{bmatrix} = \\begin{bmatrix}3\\sqrt{2}\\\\ 3\\end{bmatrix}"}</Tex>.</>,
        <>Giải hệ tam giác <Tex>{"\\begin{bmatrix}\\sqrt{2} & \\sqrt{2}\\\\ 0 & 1\\end{bmatrix}\\begin{bmatrix}\\hat{x}_1\\\\\\hat{x}_2\\end{bmatrix} = \\begin{bmatrix}3\\sqrt{2}\\\\ 3\\end{bmatrix}"}</Tex>: hàng 2 cho <Tex>{"\\hat{x}_2 = 3"}</Tex>, hàng 1 cho <Tex>{"\\hat{x}_1 + 3 = 3 \\implies \\hat{x}_1 = 0"}</Tex>.</>,
      ],
      answer: <>Nghiệm tối ưu là <Tex>{"\\hat{\\mathbf{x}} = (0, 3)^T"}</Tex> với hình chiếu gần nhất <Tex>{"\\mathbf{A}\\hat{\\mathbf{x}} = (3, 3, 3)^T"}</Tex>.</>,
    },
  ],
  takeaways: [
    <>Hệ trực chuẩn thỏa <Tex>{"\\mathbf{Q}^T\\mathbf{Q} = \\mathbf{I}"}</Tex>, bảo toàn độ dài và góc nên cực kỳ ổn định số học.</>,
    <>Quy trình Gram–Schmidt chuyển hệ cột độc lập thành <Tex>{"\\mathbf{A} = \\mathbf{Q}\\mathbf{R}"}</Tex> với <Tex>{"\\mathbf{R}"}</Tex> tam giác trên.</>,
    <>Khi <Tex>{"\\mathbf{A}\\mathbf{x} = \\mathbf{b}"}</Tex> vô nghiệm, nghiệm bình phương tối thiểu thỏa <Tex>{"\\mathbf{A}^T\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^T\\mathbf{b}"}</Tex> (hoặc gọn hơn <Tex>{"\\mathbf{R}\\hat{\\mathbf{x}} = \\mathbf{Q}^T\\mathbf{b}"}</Tex>).</>,
  ],
};

export default function Topic06Orthogonality() {
  return <CompleteTopic data={data} />;
}
