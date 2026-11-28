"use client";

import { useEffect, useRef, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { clamp, fmtNum, solveBasisCoords2D, type Vec2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  c1: {
    label: "Tọa độ thứ nhất c₁",
    desc: "Số bước đi dọc theo hướng vector cơ sở v₁ để ghép tới đích b.",
    live: "c1",
    color: ACCENT,
  },
  c2: {
    label: "Tọa độ thứ hai c₂",
    desc: "Số bước đi dọc theo hướng vector cơ sở v₂.",
    live: "c2",
    color: CORAL,
  },
  v1: {
    label: "Vector sinh / cơ sở v₁",
    desc: "Trục quy chiếu thứ nhất của hệ cơ sở ℬ.",
    color: ACCENT,
  },
  v2: {
    label: "Vector sinh / cơ sở v₂",
    desc: "Trục quy chiếu thứ hai; phải không cùng phương với v₁ để sinh toàn bộ ℝ².",
    color: CORAL,
  },
  PB: {
    label: "Ma trận chuyển cơ sở P_ℬ = [v₁  v₂]",
    desc: "Đổi từ tọa độ trong cơ sở ℬ về tọa độ chuẩn thông thường; khả nghịch khi và chỉ khi ℬ là cơ sở.",
    live: "dim",
    color: PURPLE,
  },
  xB: {
    label: "Vector tọa độ [b]_ℬ = (c₁, c₂)ᵀ",
    desc: "Địa chỉ duy nhất của vector b khi đọc trên tấm lưới xiên của cơ sở ℬ.",
    live: "coords",
    color: GREEN,
  },
};

function SpanAndBasisLab() {
  const store = useLiveStore();
  const [v1, setV1] = useState<Vec2>([1.5, 0.5]);
  const [v2, setV2] = useState<Vec2>([0.5, 1.5]);
  const [b, setB] = useState<Vec2>([3.0, 2.5]);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<"v1" | "v2" | "b" | null>(null);

  const sol = solveBasisCoords2D(v1, v2, b);
  const dimSpan = sol.independent ? 2 : Math.hypot(v1[0], v1[1]) > 1e-6 || Math.hypot(v2[0], v2[1]) > 1e-6 ? 1 : 0;

  useEffect(() => {
    store.setValues({
      c1: sol.coords ? fmtNum(sol.coords[0], 2) : "—",
      c2: sol.coords ? fmtNum(sol.coords[1], 2) : "—",
      coords: sol.coords ? `(${fmtNum(sol.coords[0])}, ${fmtNum(sol.coords[1])})` : "Ngoài Span",
      dim: `dim(Span) = ${dimSpan}`,
    });
  }, [store, sol, dimSpan]);

  const VB = 380;
  const O = 190;
  const K = 38;
  const sx = (x: number) => O + x * K;
  const sy = (y: number) => O - y * K;

  const toVec = (e: React.PointerEvent): Vec2 => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VB;
    const py = ((e.clientY - r.top) / r.height) * VB;
    return [
      Math.round(clamp((px - O) / K, -4.2, 4.2) * 2) / 2,
      Math.round(clamp((O - py) / K, -4.2, 4.2) * 2) / 2,
    ];
  };

  return (
    <LabShell
      code="LAB 04"
      title="Lưới Tọa độ Cơ sở Xiên, Span & Độc lập Tuyến tính"
      badge={
        sol.independent ? (
          <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">
            Độc lập · Cơ sở ℝ²
          </span>
        ) : (
          <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral">
            Phụ thuộc · Span sụp về {dimSpan}D
          </span>
        )
      }
      hint="Kéo b (tím) để đọc tọa độ [b]_ℬ · Kéo v₁, v₂ trùng phương để thấy Span sụp xuống 1 đường thẳng"
      toolbar={
        <>
          <LabButton onClick={() => { setV1([1, 1]); setV2([1, -1]); setB([3, 1]); }}>Cơ sở Slide &#123;(1,1),(1,−1)&#125;</LabButton>
          <LabButton onClick={() => { setV1([1, 1.5]); setV2([2, 3]); setB([2, 1]); }}>Phụ thuộc (v₂ = 2v₁)</LabButton>
          <LabButton onClick={() => { setV1([1.5, 0.5]); setV2([0.5, 1.5]); setB([3, 2.5]); }}>↺ Mặc định</LabButton>
        </>
      }
      controls={
        <p className="px-2 text-xs leading-relaxed text-muted">
          Khi <Tex>{"\\{\\mathbf{v}_1, \\mathbf{v}_2\\}"}</Tex> độc lập tuyến tính, lưới đường song song phủ kín mặt
          phẳng nên mọi điểm <Tex>{"\\mathbf{b}"}</Tex> đều có bộ tọa độ <Tex>{"(c_1, c_2)"}</Tex> <strong>duy nhất</strong>.
          Khi chúng cùng phương, toàn bộ tổ hợp bị nhốt trên một đường thẳng duy nhất!
        </p>
      }
      stats={[
        { label: "Chiều dim(Span)", value: `${dimSpan} chiều`, tok: "PB", color: sol.independent ? GREEN : CORAL },
        { label: "Hệ số c₁ (theo v₁)", value: sol.coords ? fmtNum(sol.coords[0], 2) : "—", tok: "c1", color: ACCENT },
        { label: "Hệ số c₂ (theo v₂)", value: sol.coords ? fmtNum(sol.coords[1], 2) : "—", tok: "c2", color: CORAL },
        { label: "b có thuộc Span?", value: sol.inSpan ? "Có (Thuộc Span)" : "Không (Vô nghiệm)", tok: "xB", color: sol.inSpan ? GREEN : CORAL },
      ]}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB} ${VB}`}
        className="block aspect-square w-full touch-none select-none"
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const nxt = toVec(e);
          if (dragRef.current === "v1") setV1(nxt);
          else if (dragRef.current === "v2") setV2(nxt);
          else setB(nxt);
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerCancel={() => { dragRef.current = null; }}
      >
        {/* Standard axes */}
        <line x1={12} y1={O} x2={VB - 12} y2={O} stroke="var(--line)" strokeWidth={1.3} />
        <line x1={O} y1={12} x2={O} y2={VB - 12} stroke="var(--line)" strokeWidth={1.3} />

        {/* Skewed basis grid when independent, or 1D span line when collinear */}
        {sol.independent ? (
          Array.from({ length: 9 }, (_, i) => i - 4).map((k) => (
            <g key={k}>
              <line
                x1={sx(k * v1[0] - 4 * v2[0])}
                y1={sy(k * v1[1] - 4 * v2[1])}
                x2={sx(k * v1[0] + 4 * v2[0])}
                y2={sy(k * v1[1] + 4 * v2[1])}
                stroke="var(--coral)"
                strokeOpacity={0.18}
                strokeWidth={0.9}
              />
              <line
                x1={sx(-4 * v1[0] + k * v2[0])}
                y1={sy(-4 * v1[1] + k * v2[1])}
                x2={sx(4 * v1[0] + k * v2[0])}
                y2={sy(4 * v1[1] + k * v2[1])}
                stroke="var(--accent)"
                strokeOpacity={0.18}
                strokeWidth={0.9}
              />
            </g>
          ))
        ) : dimSpan === 1 ? (
          (() => {
            const g = Math.hypot(v1[0], v1[1]) >= Math.hypot(v2[0], v2[1]) ? v1 : v2;
            const len = Math.hypot(g[0], g[1]);
            return (
              <line
                x1={sx((-6 * g[0]) / len)}
                y1={sy((-6 * g[1]) / len)}
                x2={sx((6 * g[0]) / len)}
                y2={sy((6 * g[1]) / len)}
                stroke="var(--purple)"
                strokeWidth={3}
                strokeOpacity={0.5}
              />
            );
          })()
        ) : null}

        {/* Parallelogram construction c1*v1 + c2*v2 = b */}
        {sol.coords && (
          <g>
            <line
              x1={O}
              y1={O}
              x2={sx(sol.coords[0] * v1[0])}
              y2={sy(sol.coords[0] * v1[1])}
              stroke="var(--accent)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <line
              x1={sx(sol.coords[0] * v1[0])}
              y1={sy(sol.coords[0] * v1[1])}
              x2={sx(b[0])}
              y2={sy(b[1])}
              stroke="var(--coral)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
          </g>
        )}

        {/* v1 */}
        <line x1={O} y1={O} x2={sx(v1[0])} y2={sy(v1[1])} stroke="var(--accent)" strokeWidth={2.8} />
        <circle
          cx={sx(v1[0])}
          cy={sy(v1[1])}
          r={6.5}
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = "v1";
          }}
        />
        <text x={sx(v1[0]) + 8} y={sy(v1[1]) - 6} className="fill-accent font-mono text-[10.5px] font-semibold">
          v₁
        </text>

        {/* v2 */}
        <line x1={O} y1={O} x2={sx(v2[0])} y2={sy(v2[1])} stroke="var(--coral)" strokeWidth={2.8} />
        <circle
          cx={sx(v2[0])}
          cy={sy(v2[1])}
          r={6.5}
          fill="var(--coral)"
          stroke="var(--surface)"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = "v2";
          }}
        />
        <text x={sx(v2[0]) + 8} y={sy(v2[1]) + 4} className="fill-coral font-mono text-[10.5px] font-semibold">
          v₂
        </text>

        {/* Target b */}
        <line x1={O} y1={O} x2={sx(b[0])} y2={sy(b[1])} stroke="var(--purple)" strokeWidth={2.2} strokeOpacity={0.75} />
        <circle
          cx={sx(b[0])}
          cy={sy(b[1])}
          r={7.5}
          fill="var(--purple)"
          stroke="var(--surface)"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = "b";
          }}
        />
        <text x={sx(b[0]) + 9} y={sy(b[1]) - 7} className="fill-purple font-mono text-[11px] font-semibold">
          b({fmtNum(b[0])}, {fmtNum(b[1])})
        </text>
      </svg>
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "span-co-so",
  intuition: (
    <>
      <P>
        Cho một nắm các vector <Tex>{"\\mathbf{v}_1, \\dots, \\mathbf{v}_k"}</Tex>, có hai câu hỏi cốt lõi nhất của Đại
        số tuyến tính: (1) Pha trộn chúng lại thì vươn tới được vùng không gian nào (<strong>Span</strong>)? (2) Trong bộ
        đó có vector nào “ăn theo” các vector còn lại và có thể vứt bỏ mà không thu hẹp vùng phủ (<strong>Độc lập tuyến
        tính</strong>)?
      </P>
      <P>
        Khi một hệ vector vừa <strong>phủ trọn không gian</strong> (không thiếu) vừa <strong>độc lập tuyến tính</strong>{" "}
        (không thừa), nó tạo thành một <strong>Cơ sở (Basis)</strong> — tức một hệ trục tọa độ chuẩn xác nơi mọi điểm có
        một địa chỉ duy nhất.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Không gian con (Subspace) vs Đa tạp Affine",
      tex: "\\mathbf{0} \\in S, \\quad \\mathbf{u},\\mathbf{v}\\in S \\implies \\alpha\\mathbf{u}+\\beta\\mathbf{v}\\in S",
      body: "Một đường thẳng hay mặt phẳng trong ℝ³ CHỈ là không gian con khi đi qua gốc tọa độ 0! Tập nghiệm của Ax = 0 luôn là subspace; tập nghiệm của Ax = b (b ≠ 0) bị dịch khỏi gốc nên là không gian affine.",
    },
    {
      title: "Định lý bất biến Số chiều dim(V)",
      tex: "|\\mathcal{B}_1| = |\\mathcal{B}_2| = \\dim(V)",
      body: "Dù một không gian vector có vô số bộ cơ sở khác nhau, mọi cơ sở của cùng không gian V đều có ĐÚNG CÙNG SỐ LƯỢNG vector — con số bất biến đó gọi là số chiều dim(V).",
    },
    {
      title: "Ma trận Chuyển cơ sở & Đổi hệ quy chiếu (Bổ sung quan trọng)",
      tex: "[\\mathbf{x}]_{\\mathcal{B}'} = \\mathbf{P}_{\\mathcal{B}'\\leftarrow\\mathcal{B}}[\\mathbf{x}]_{\\mathcal{B}}, \\quad \\mathbf{P}_{\\mathcal{B}'\\leftarrow\\mathcal{B}} = \\mathbf{P}_{\\mathcal{B}'}^{-1}\\mathbf{P}_{\\mathcal{B}}",
      body: "Cùng một điểm vật lý trong không gian nhưng mỗi người quan sát dùng một hệ cơ sở riêng sẽ đọc các con số tọa độ khác nhau — chéo hóa và PCA thực chất chính là chọn cơ sở đẹp nhất!",
    },
    {
      title: "Công thức số chiều Grassmann cho Tổng & Giao hai không gian con",
      tex: "\\dim(U + W) = \\dim(U) + \\dim(W) - \\dim(U \\cap W)",
      body: "Hợp U ∪ W hiếm khi là không gian con (cộng 1 vector trên trục Ox và 1 vector trên trục Oy rơi ra ngoài hợp!), nên ta dùng tổng U + W = {u + w}.",
    },
  ],
  formulas: [
    {
      title: "Tổ hợp Tuyến tính, Span & Điều kiện Độc lập Tuyến tính",
      caption: "Rê chuột lên c₁, c₂ để đối chiếu phép phân tích hình bình hành trong Lab 04",
      tex: "\\tok{c1}{c_1}\\tok{v1}{\\mathbf{v}_1} + \\tok{c2}{c_2}\\tok{v2}{\\mathbf{v}_2} = \\mathbf{b}, \\qquad \\text{độc lập} \\iff (c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k = \\mathbf{0} \\implies c_1=\\dots=c_k=0)",
      tokens,
      why: [
        {
          question: <>Tại sao điều kiện <Tex>{"c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k = \\mathbf{0}"}</Tex> chỉ có nghiệm tầm thường lại đảm bảo <strong>không có vector nào dư thừa</strong>?</>,
          answer: (
            <>
              Giả sử tồn tại một hệ số khác 0, ví dụ <Tex>{"c_1 \\ne 0"}</Tex>. Chia hai vế cho <Tex>{"c_1"}</Tex> và
              chuyển vế, ta rút được ngay <Tex>{"\\mathbf{v}_1 = -\\frac{c_2}{c_1}\\mathbf{v}_2 - \\dots - \\frac{c_k}{c_1}\\mathbf{v}_k"}</Tex>!
              Nghĩa là <Tex>{"\\mathbf{v}_1"}</Tex> chỉ là bản pha trộn lại của các vector kia — bỏ nó đi tập{" "}
              <Tex>{"\\operatorname{Span}"}</Tex> không hề suy giảm.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Kiểm tra độc lập",
          title: "Kiểm tra tính độc lập tuyến tính của 3 vector trong ℝ³",
          scenario: (
            <>
              Xét <Tex>{"\\mathbf{v}_1=(1,0,1)^T,\\; \\mathbf{v}_2=(0,1,1)^T,\\; \\mathbf{v}_3=(1,1,2)^T"}</Tex>. Hệ có độc
              lập không? Tìm <Tex>{"\\dim(\\operatorname{Span})"}</Tex>.
            </>
          ),
          steps: [
            <>Xếp làm các cột của ma trận <Tex>{"\\mathbf{V} = \\begin{bmatrix}1&0&1\\\\0&1&1\\\\1&1&2\\end{bmatrix}"}</Tex> và giải <Tex>{"\\mathbf{V}\\mathbf{c} = \\mathbf{0}"}</Tex>.</>,
            <>Khử Gauss <Tex>{"R_3 \\leftarrow R_3 - R_1 - R_2"}</Tex> cho hàng 3 bằng <Tex>{"[0, 0, 0]"}</Tex> (chỉ có 2 pivot ở cột 1, 2).</>,
            <>Thực chất <Tex>{"\\mathbf{v}_3 = \\mathbf{v}_1 + \\mathbf{v}_2 \\iff 1\\mathbf{v}_1 + 1\\mathbf{v}_2 - 1\\mathbf{v}_3 = \\mathbf{0}"}</Tex>.</>,
          ],
          result: <>Hệ <strong>phụ thuộc tuyến tính</strong>; cơ sở của Span là <Tex>{"\\{\\mathbf{v}_1, \\mathbf{v}_2\\}"}</Tex> nên <Tex>{"\\dim(\\operatorname{Span}) = 2"}</Tex>.</>,
        },
        {
          tag: "Kiểm tra Không gian con",
          title: "Phân biệt không gian con và mặt phẳng lệch gốc",
          scenario: (
            <>
              Trong <Tex>{"\\mathbb{R}^3"}</Tex>, xét <Tex>{"S_1 = \\{(x,y,z) : x - 2y + z = 0\\}"}</Tex> và{" "}
              <Tex>{"S_2 = \\{(x,y,z) : x - 2y + z = 1\\}"}</Tex>. Tập nào là không gian con?
            </>
          ),
          steps: [
            <>Thử vector không <Tex>{"(0,0,0)"}</Tex>: <Tex>{"0 - 0 + 0 = 0"}</Tex> nên <Tex>{"\\mathbf{0} \\in S_1"}</Tex>, nhưng <Tex>{"0 \\ne 1"}</Tex> nên <Tex>{"\\mathbf{0} \\notin S_2"}</Tex> (loại ngay <Tex>{"S_2"}</Tex>!).</>,
            <>Với <Tex>{"S_1"}</Tex>, đặt <Tex>{"y=s, z=t \\implies (2s-t, s, t) = s(2,1,0) + t(-1,0,1) = \\operatorname{Span}\\{(2,1,0),(-1,0,1)\\}"}</Tex>.</>,
          ],
          result: <>Chỉ <Tex>{"S_1"}</Tex> là không gian con (chiều bằng 2); <Tex>{"S_2"}</Tex> là mặt phẳng affine không qua gốc.</>,
        },
      ],
    },
    {
      title: "Tọa độ Duy nhất trong Cơ sở ℬ & Ma trận Chuyển Cơ sở",
      caption: "Nhân P_ℬ đổi từ tọa độ cơ sở ℬ ra chuẩn; nhân P_ℬ⁻¹ đổi từ chuẩn vào cơ sở ℬ",
      tex: "\\mathbf{b} = \\tok{PB}{\\mathbf{P}_{\\mathcal{B}}}\\,\\tok{xB}{[\\mathbf{b}]_{\\mathcal{B}}} \\;\\Longleftrightarrow\\; \\tok{xB}{[\\mathbf{b}]_{\\mathcal{B}}} = \\tok{PB}{\\mathbf{P}_{\\mathcal{B}}}^{-1}\\mathbf{b}, \\qquad \\tok{PB}{\\mathbf{P}_{\\mathcal{B}}} = [\\tok{v1}{\\mathbf{v}_1}\\;\\dots\\;\\tok{v2}{\\mathbf{v}_n}]",
      tokens,
      why: [
        {
          question: <>Tại sao tính độc lập tuyến tính của cơ sở <Tex>{"\\mathcal{B}"}</Tex> lại bảo đảm mỗi vector có <strong>đúng một bộ tọa độ duy nhất</strong>?</>,
          answer: (
            <>
              Giả sử <Tex>{"\\mathbf{b}"}</Tex> có hai bộ tọa độ <Tex>{"\\sum c_i\\mathbf{v}_i = \\sum d_i\\mathbf{v}_i"}</Tex>.
              Trừ vế theo vế ta được <Tex>{"\\sum (c_i - d_i)\\mathbf{v}_i = \\mathbf{0}"}</Tex>. Vì{" "}
              <Tex>{"\\mathcal{B}"}</Tex> độc lập tuyến tính nên bắt buộc mọi hiệu <Tex>{"c_i - d_i = 0 \\iff c_i = d_i"}</Tex>!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Ví dụ Slide NEU",
          title: "Tìm tọa độ của b = (5, 1) trong cơ sở trực giao xoay 45°",
          scenario: <>Cho cơ sở <Tex>{"\\mathcal{B} = \\{(1, 1)^T,\\, (1, -1)^T\\}"}</Tex> của <Tex>{"\\mathbb{R}^2"}</Tex> và <Tex>{"\\mathbf{b} = (5, 1)^T"}</Tex>.</>,
          steps: [
            <>Lập ma trận cơ sở <Tex>{"\\mathbf{P}_{\\mathcal{B}} = \\begin{bmatrix}1 & 1\\\\ 1 & -1\\end{bmatrix}"}</Tex> (<Tex>{"\\det = -2 \\ne 0"}</Tex>).</>,
            <>Giải <Tex>{"c_1 + c_2 = 5"}</Tex> và <Tex>{"c_1 - c_2 = 1"}</Tex>: cộng vế được <Tex>{"2c_1 = 6 \\implies c_1 = 3"}</Tex>, suy ra <Tex>{"c_2 = 2"}</Tex>.</>,
          ],
          result: <>Tọa độ duy nhất theo cơ sở <Tex>{"\\mathcal{B}"}</Tex> là <Tex>{"[\\mathbf{b}]_{\\mathcal{B}} = (3, 2)^T"}</Tex> (tức <Tex>{"3(1,1) + 2(1,-1) = (5,1)"}</Tex>).</>,
        },
        {
          tag: "Đổi giữa 2 cơ sở",
          title: "Chuyển tọa độ từ cơ sở ℬ sang cơ sở ℬ′",
          scenario: (
            <>
              Biết <Tex>{"[\\mathbf{x}]_{\\mathcal{B}} = (3, 2)^T"}</Tex> với <Tex>{"\\mathcal{B} = \\{(1,1),(1,-1)\\}"}</Tex>,
              hãy tìm tọa độ của cùng vector đó trong cơ sở <Tex>{"\\mathcal{B}' = \\{(1,0),(1,1)\\}"}</Tex>.
            </>
          ),
          steps: [
            <>Đổi về tọa độ chuẩn trước: <Tex>{"\\mathbf{x} = \\mathbf{P}_{\\mathcal{B}}[\\mathbf{x}]_{\\mathcal{B}} = (5, 1)^T"}</Tex>.</>,
            <>Nhân nghịch đảo <Tex>{"\\mathbf{P}_{\\mathcal{B}'}^{-1} = \\begin{bmatrix}1 & 1\\\\ 0 & 1\\end{bmatrix}^{-1} = \\begin{bmatrix}1 & -1\\\\ 0 & 1\\end{bmatrix}"}</Tex> với <Tex>{"(5, 1)^T"}</Tex> được <Tex>{"(4, 1)^T"}</Tex>.</>,
          ],
          result: <><Tex>{"[\\mathbf{x}]_{\\mathcal{B}'} = (4, 1)^T"}</Tex> (kiểm tra: <Tex>{"4(1,0) + 1(1,1) = (5,1)"}</Tex>).</>,
        },
      ],
    },
  ],
  lab: <SpanAndBasisLab />,
  experiments: [
    <>Bấm <strong>Cơ sở Slide &#123;(1,1),(1,−1)&#125;</strong>: xem tấm lưới xoay nghiêng 45° và đọc trực tiếp tọa độ <Tex>{"(c_1, c_2) = (2, 1)"}</Tex> cho điểm <Tex>{"(3, 1)"}</Tex>.</>,
    <>Bấm <strong>Phụ thuộc (v₂ = 2v₁)</strong>: tấm lưới biến mất, chỉ còn đường thẳng màu tím 1 chiều; điểm <Tex>{"\\mathbf{b}=(2,1)"}</Tex> nằm lệch ra ngoài nên báo <em>Vô nghiệm</em>!</>,
    <>Giữ nguyên trạng thái phụ thuộc đó rồi kéo <Tex>{"\\mathbf{b}"}</Tex> đặt nằm đè lên đường thẳng màu tím: trạng thái chuyển ngay sang <em>Có (Thuộc Span)</em>.</>,
    <>Thử kéo hai vector <Tex>{"\\mathbf{v}_1, \\mathbf{v}_2"}</Tex> lại gần sát phương của nhau (góc rất nhọn): xem các hệ số <Tex>{"c_1, c_2"}</Tex> phình to dữ dội — hiện tượng bất ổn định do đa cộng tuyến!</>,
  ],
  mlApplications: [
    {
      domain: "Tiền xử lý Đặc trưng & Kinh tế lượng",
      title: "Bẫy Biến giả (Dummy Variable Trap) trong One-Hot Encoding",
      formulaTex: "\\mathbf{x}_{\\text{Bắc}} + \\mathbf{x}_{\\text{Trung}} + \\mathbf{x}_{\\text{Nam}} = \\mathbf{1}_N",
      description:
        "Khi mã hóa One-Hot cho 3 miền mà giữ cả cột hệ số chặn 1, tổng 3 cột One-Hot bằng hệt cột 1 (phụ thuộc tuyến tính!). Vì vậy phải bỏ 1 cột tham chiếu (drop_first=True) để giữ cơ sở độc lập.",
    },
    {
      domain: "Xử lý Ảnh & Tín hiệu",
      title: "Học Từ điển Thưa (Sparse Dictionary Learning) & JPEG DCT",
      formulaTex: "\\mathbf{x} \\approx \\sum_{j=1}^K c_j \\mathbf{d}_j, \\quad \\|\\mathbf{c}\\|_0 \\ll K",
      description:
        "Chuẩn nén ảnh JPEG đổi cơ sở từ từng điểm ảnh rời rạc sang cơ sở sóng cosin (DCT): trong cơ sở mới, 90% hệ số tọa độ gần bằng 0 nên nén dung lượng giảm 10 lần mà mắt không phân biệt được!",
    },
    {
      domain: "Giải thích Mô hình AI (Mechanistic Interpretability)",
      title: "Biểu diễn Khái niệm trong Không gian Ẩn LLM (Sparse Autoencoders)",
      formulaTex: "\\mathbf{h} = \\sum_i a_i \\mathbf{f}_i",
      description:
        "Các nhà nghiên cứu Anthropic/DeepMind tách vector kích hoạt neuron thành tổ hợp tuyến tính của các hướng khái niệm cơ sở để hiểu khi nào mô hình đang nghĩ về 'code Python' hay 'nói dối'.",
    },
  ],
  exercises: [
    {
      title: "Tìm cơ sở và số chiều của một không gian con cho bởi phương trình",
      level: "Cơ bản",
      formulaTex: "S = \\{(x,y,z)\\in\\mathbb{R}^3 : x - 2y + 3z = 0\\}",
      question: <>Chứng minh <Tex>{"S"}</Tex> là không gian con của <Tex>{"\\mathbb{R}^3"}</Tex>, tìm một cơ sở và số chiều của <Tex>{"S"}</Tex>.</>,
      hint: <>Rút <Tex>{"x = 2y - 3z"}</Tex> theo hai tham số tự do <Tex>{"y = s,\\, z = t"}</Tex>.</>,
      steps: [
        <>Mọi phần tử thuộc <Tex>{"S"}</Tex> viết được thành <Tex>{"(2y - 3z,\\, y,\\, z)^T = y(2, 1, 0)^T + z(-3, 0, 1)^T"}</Tex>.</>,
        <>Vậy <Tex>{"S = \\operatorname{Span}\\{(2,1,0)^T,\\, (-3,0,1)^T\\}"}</Tex>, nên <Tex>{"S"}</Tex> tự động là không gian con.</>,
        <>Hai vector sinh không tỉ lệ với nhau (nhìn hai tọa độ cuối <Tex>{"(1,0)"}</Tex> và <Tex>{"(0,1)"}</Tex>) nên độc lập tuyến tính.</>,
      ],
      answer: <>Cơ sở là <Tex>{"\\{(2,1,0)^T,\\, (-3,0,1)^T\\}"}</Tex> và <Tex>{"\\dim(S) = 2"}</Tex> (một mặt phẳng qua gốc).</>,
    },
    {
      title: "Kiểm tra vector thuộc Span và rút trích cơ sở tối giản",
      level: "Vận dụng",
      formulaTex: "\\mathbf{b} \\in \\operatorname{Span}(\\mathbf{v}_1, \\mathbf{v}_2, \\mathbf{v}_3)?",
      question: (
        <>
          Cho <Tex>{"\\mathbf{v}_1=(1,2,1)^T,\\; \\mathbf{v}_2=(2,4,2)^T,\\; \\mathbf{v}_3=(1,0,3)^T"}</Tex>. Lọc ra một
          cơ sở cho <Tex>{"W = \\operatorname{Span}(\\mathbf{v}_1,\\mathbf{v}_2,\\mathbf{v}_3)"}</Tex> và kiểm tra{" "}
          <Tex>{"\\mathbf{b} = (3, 2, 5)^T"}</Tex> có thuộc <Tex>{"W"}</Tex> không.
        </>
      ),
      hint: <>Nhận xét ngay quan hệ giữa <Tex>{"\\mathbf{v}_1"}</Tex> và <Tex>{"\\mathbf{v}_2"}</Tex>.</>,
      steps: [
        <>Vì <Tex>{"\\mathbf{v}_2 = 2\\mathbf{v}_1"}</Tex> nên loại bỏ <Tex>{"\\mathbf{v}_2"}</Tex>; còn <Tex>{"\\mathbf{v}_1"}</Tex> và <Tex>{"\\mathbf{v}_3"}</Tex> không tỉ lệ nên <Tex>{"\\{\\mathbf{v}_1, \\mathbf{v}_3\\}"}</Tex> là cơ sở của <Tex>{"W"}</Tex> (<Tex>{"\\dim W = 2"}</Tex>).</>,
        <>Giải <Tex>{"c_1(1,2,1)^T + c_3(1,0,3)^T = (3,2,5)^T"}</Tex>: từ tọa độ thứ hai suy ra <Tex>{"2c_1 = 2 \\implies c_1 = 1"}</Tex>.</>,
        <>Thế vào tọa độ đầu được <Tex>{"1 + c_3 = 3 \\implies c_3 = 2"}</Tex>; kiểm tra tọa độ cuối: <Tex>{"1(1) + 2(3) = 7 \\ne 5"}</Tex> (mâu thuẫn!).</>,
      ],
      answer: <>Cơ sở là <Tex>{"\\{\\mathbf{v}_1, \\mathbf{v}_3\\}"}</Tex>, và <Tex>{"\\mathbf{b} \\notin W"}</Tex>.</>,
    },
    {
      title: "Áp dụng công thức chiều Grassmann cho hai mặt phẳng trong ℝ³",
      level: "Nâng cao",
      formulaTex: "\\dim(U+W) = \\dim U + \\dim W - \\dim(U\\cap W)",
      question: (
        <>
          Cho hai mặt phẳng khác nhau cùng đi qua gốc tọa độ <Tex>{"U, W \\subset \\mathbb{R}^3"}</Tex> (<Tex>{"\\dim U = \\dim W = 2"}</Tex>
          ). Chứng minh giao tuyến <Tex>{"U \\cap W"}</Tex> bắt buộc là một đường thẳng có số chiều bằng 1.
        </>
      ),
      hint: <>Vì <Tex>{"U \\ne W"}</Tex> và nằm trong <Tex>{"\\mathbb{R}^3"}</Tex>, số chiều của <Tex>{"U + W"}</Tex> chỉ có thể bằng bao nhiêu?</>,
      steps: [
        <>Vì <Tex>{"U \\subsetneq U + W \\subseteq \\mathbb{R}^3"}</Tex> và <Tex>{"\\dim U = 2"}</Tex>, suy ra <Tex>{"2 < \\dim(U+W) \\le 3 \\implies \\dim(U+W) = 3"}</Tex>.</>,
        <>Thay vào công thức Grassmann: <Tex>{"3 = 2 + 2 - \\dim(U\\cap W) \\implies \\dim(U\\cap W) = 1"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\dim(U\\cap W) = 1"}</Tex> — hai mặt phẳng phân biệt qua gốc trong <Tex>{"\\mathbb{R}^3"}</Tex> không bao giờ chỉ cắt nhau tại 1 điểm mà luôn giao nhau theo 1 đường thẳng!</>,
    },
    {
      title: "Bất ổn định trọng số khi hai đặc trưng gần phụ thuộc tuyến tính (VIF / Multicollinearity)",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{v}_1 = (1, 0)^T,\\; \\mathbf{v}_2 = (1, 0.001)^T",
      question: (
        <>
          Giả sử hai cột đặc trưng gần trùng nhau <Tex>{"\\mathbf{v}_1 = (1, 0)^T"}</Tex> và{" "}
          <Tex>{"\\mathbf{v}_2 = (1, 0.001)^T"}</Tex>. Tìm tọa độ <Tex>{"(c_1, c_2)"}</Tex> biểu diễn nhãn{" "}
          <Tex>{"\\mathbf{b} = (0, 1)^T"}</Tex> và nhận xét khi nhãn nhiễu nhẹ thành <Tex>{"\\mathbf{b}' = (0, -1)^T"}</Tex>.
        </>
      ),
      hint: <>Giải <Tex>{"c_1 + c_2 = 0"}</Tex> và <Tex>{"0.001 c_2 = 1"}</Tex>.</>,
      steps: [
        <>Với <Tex>{"\\mathbf{b} = (0, 1)^T"}</Tex>: <Tex>{"c_2 = 1000"}</Tex> và <Tex>{"c_1 = -1000"}</Tex>.</>,
        <>Khi nhiễu đảo sang <Tex>{"\\mathbf{b}' = (0, -1)^T"}</Tex>: trọng số lật ngược thành <Tex>{"c_1 = +1000,\\, c_2 = -1000"}</Tex> (nhảy vọt 2000 đơn vị!).</>,
      ],
      answer: <>Các cột gần phụ thuộc tuyến tính làm trọng số đối dấu khổng lồ và cực nhạy nhiễu — phải loại bớt đặc trưng hoặc dùng Ridge Regression.</>,
    },
  ],
  takeaways: [
    <>Tập <Tex>{"\\operatorname{Span}(\\mathbf{v}_1,\\dots,\\mathbf{v}_k)"}</Tex> luôn là một không gian con chứa gốc tọa độ <Tex>{"\\mathbf{0}"}</Tex>.</>,
    <>Cơ sở = Hệ sinh + Độc lập tuyến tính; số phần tử của cơ sở là số chiều <Tex>{"\\dim(V)"}</Tex>.</>,
    <>Mọi vector có duy nhất một bộ tọa độ <Tex>{"[\\mathbf{x}]_{\\mathcal{B}} = \\mathbf{P}_{\\mathcal{B}}^{-1}\\mathbf{x}"}</Tex> đối với một cơ sở cho trước.</>,
    <>Trong học máy, các cột đặc trưng phụ thuộc (hoặc gần phụ thuộc) gây suy biến và làm phương sai trọng số bùng nổ.</>,
  ],
};

export default function Topic04Basis() {
  return <CompleteTopic data={data} />;
}
