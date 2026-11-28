"use client";

import { useEffect, useRef, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented, Toggle } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { clamp, fmtNum, lpNorm, vectorGeometry2D, type Vec2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  dot: {
    label: "Tích vô hướng u · v",
    desc: "Dương khi góc nhọn (< 90°), bằng 0 khi vuông góc (= 90°), và âm khi góc tù (> 90°).",
    live: "dot",
    color: ACCENT,
  },
  cos: {
    label: "Cosine Similarity cos θ ∈ [−1, 1]",
    desc: "Đo độ giống nhau về HƯỚNG mà hoàn toàn bất biến với độ dài của hai vector.",
    live: "cos",
    color: GREEN,
  },
  normu: {
    label: "Độ dài Euclid ‖u‖₂",
    desc: "Khoảng cách từ gốc tọa độ tới đầu mút vector u.",
    live: "normu",
    color: ACCENT,
  },
  normv: {
    label: "Độ dài Euclid ‖v‖₂",
    desc: "Khoảng cách từ gốc tọa độ tới đầu mút vector v.",
    live: "normv",
    color: CORAL,
  },
  proj: {
    label: "Hình chiếu vuông góc projᵥ(u)",
    desc: "Bóng nắng của vector u đổ vuông góc xuống đường thẳng chứa vector v.",
    live: "proj",
    color: PURPLE,
  },
  lp: {
    label: "Chuẩn tổng quát ‖u‖ₚ",
    desc: "p = 1 là chuẩn Manhattan (hình thoi), p = 2 là Euclid (hình tròn), p = ∞ là chuẩn cực đại (hình vuông).",
    live: "lp",
    color: PURPLE,
  },
};

function VectorProjectionLab() {
  const store = useLiveStore();
  const [u, setU] = useState<Vec2>([2.5, 3.0]);
  const [v, setV] = useState<Vec2>([3.5, 1.0]);
  const [normKind, setNormKind] = useState<"none" | "l1" | "l2" | "linf">("l2");
  const [showProj, setShowProj] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<"u" | "v" | null>(null);

  const g = vectorGeometry2D(u, v);
  const activeLp =
    normKind === "l1" ? lpNorm(u, 1) : normKind === "linf" ? lpNorm(u, "inf") : lpNorm(u, 2);

  useEffect(() => {
    store.setValues({
      dot: fmtNum(g.dot, 2),
      cos: fmtNum(g.cosTheta, 3),
      normu: fmtNum(g.normU, 2),
      normv: fmtNum(g.normV, 2),
      proj: `(${fmtNum(g.proj[0])}, ${fmtNum(g.proj[1])})`,
      lp: fmtNum(activeLp, 2),
    });
  }, [store, g, activeLp]);

  const VB = 380;
  const O = 190;
  const K = 40;
  const sx = (x: number) => O + x * K;
  const sy = (y: number) => O - y * K;

  const toVec = (e: React.PointerEvent): Vec2 => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VB;
    const py = ((e.clientY - r.top) / r.height) * VB;
    const x = Math.round(clamp((px - O) / K, -4, 4) * 4) / 4;
    const y = Math.round(clamp((O - py) / K, -4, 4) * 4) / 4;
    return [x, y];
  };

  return (
    <LabShell
      code="LAB 03"
      title="Tích vô hướng, Góc Cosine, Hình chiếu & Quả cầu Chuẩn Lp"
      badge={
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
          θ = {fmtNum(g.angleDeg, 1)}°
        </span>
      }
      hint="Nắm kéo trực tiếp đầu mũi tên u (xanh) hoặc v (cam) trên mặt phẳng"
      toolbar={
        <>
          <LabButton onClick={() => { setU([3, 4]); setV([4, -3]); }}>Vuông góc (90°)</LabButton>
          <LabButton onClick={() => { setU([1.5, 1.5]); setV([3.5, 3.5]); }}>Cùng hướng (cos=1)</LabButton>
          <LabButton onClick={() => { setU([2.5, 3]); setV([3.5, 1]); }}>↺ Mặc định</LabButton>
        </>
      }
      controls={
        <>
          <Segmented
            value={normKind}
            onChange={setNormKind}
            options={[
              { value: "l1", label: "L₁ Thoi" },
              { value: "l2", label: "L₂ Tròn" },
              { value: "linf", label: "L∞ Vuông" },
              { value: "none", label: "Ẩn chuẩn" },
            ]}
          />
          <div className="px-2 pt-2">
            <Toggle label="Hiện hình chiếu vuông góc projᵥ(u)" checked={showProj} onChange={setShowProj} />
          </div>
          <p className="px-2 text-xs leading-relaxed text-muted">
            Đường viền nét đứt quanh gốc tọa độ là <strong>quả cầu đơn vị</strong> <Tex>{"\\|\\mathbf{x}\\|_p = 2"}</Tex>:
            góc nhọn của thoi <Tex>{"L_1"}</Tex> nằm ngay trên trục tọa độ!
          </p>
        </>
      }
      stats={[
        { label: "u · v (Tích vô hướng)", value: fmtNum(g.dot, 2), tok: "dot", color: ACCENT },
        { label: "cos θ (Cosine Sim)", value: fmtNum(g.cosTheta, 3), tok: "cos", color: GREEN },
        { label: "‖u‖₁ / ‖u‖₂ / ‖u‖∞", value: `${fmtNum(lpNorm(u, 1))} · ${fmtNum(g.normU)} · ${fmtNum(lpNorm(u, "inf"))}`, tok: "lp" },
        { label: "Hình chiếu projᵥ(u)", value: `(${fmtNum(g.proj[0])}, ${fmtNum(g.proj[1])})`, tok: "proj", color: PURPLE },
        { label: "Khoảng cách ‖u − v‖₂", value: fmtNum(g.distL2, 2), color: CORAL },
      ]}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB} ${VB}`}
        className="block aspect-square w-full touch-none select-none"
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const next = toVec(e);
          if (dragRef.current === "u") setU(next);
          else setV(next);
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
      >
        {Array.from({ length: 9 }, (_, i) => i - 4).map((k) => (
          <g key={k}>
            <line x1={sx(k)} y1={14} x2={sx(k)} y2={VB - 14} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
            <line x1={14} y1={sy(k)} x2={VB - 14} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
          </g>
        ))}

        {/* Unit Lp ball of radius 2 */}
        {normKind === "l2" && (
          <circle cx={O} cy={O} r={2 * K} fill="none" stroke="var(--purple)" strokeOpacity={0.45} strokeDasharray="5 4" strokeWidth={1.5} />
        )}
        {normKind === "l1" && (
          <polygon
            points={`${sx(2)},${sy(0)} ${sx(0)},${sy(2)} ${sx(-2)},${sy(0)} ${sx(0)},${sy(-2)}`}
            fill="var(--purple)"
            fillOpacity={0.06}
            stroke="var(--purple)"
            strokeDasharray="5 4"
            strokeWidth={1.6}
          />
        )}
        {normKind === "linf" && (
          <rect
            x={sx(-2)}
            y={sy(2)}
            width={4 * K}
            height={4 * K}
            fill="var(--purple)"
            fillOpacity={0.05}
            stroke="var(--purple)"
            strokeDasharray="5 4"
            strokeWidth={1.6}
          />
        )}

        {/* Line through v & orthogonal projection */}
        {showProj && g.normV > 0.05 && (
          <g>
            <line
              x1={sx((-5 * v[0]) / g.normV)}
              y1={sy((-5 * v[1]) / g.normV)}
              x2={sx((5 * v[0]) / g.normV)}
              y2={sy((5 * v[1]) / g.normV)}
              stroke="var(--coral)"
              strokeOpacity={0.22}
              strokeDasharray="4 4"
            />
            {/* Residual drop line u -> proj */}
            <line
              x1={sx(u[0])}
              y1={sy(u[1])}
              x2={sx(g.proj[0])}
              y2={sy(g.proj[1])}
              stroke="var(--green)"
              strokeWidth={1.8}
              strokeDasharray="3 3"
            />
            {/* Projected vector */}
            <line x1={O} y1={O} x2={sx(g.proj[0])} y2={sy(g.proj[1])} stroke="var(--purple)" strokeWidth={3.2} />
            <circle cx={sx(g.proj[0])} cy={sy(g.proj[1])} r={4.5} fill="var(--purple)" />
          </g>
        )}

        {/* Vector v */}
        <line x1={O} y1={O} x2={sx(v[0])} y2={sy(v[1])} stroke="var(--coral)" strokeWidth={2.6} />
        <circle
          cx={sx(v[0])}
          cy={sy(v[1])}
          r={7}
          fill="var(--coral)"
          stroke="var(--surface)"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = "v";
          }}
        />
        <text x={sx(v[0]) + 9} y={sy(v[1]) + 4} className="fill-coral font-mono text-[11px] font-semibold">
          v({fmtNum(v[0])}, {fmtNum(v[1])})
        </text>

        {/* Vector u */}
        <line x1={O} y1={O} x2={sx(u[0])} y2={sy(u[1])} stroke="var(--accent)" strokeWidth={2.8} />
        <circle
          cx={sx(u[0])}
          cy={sy(u[1])}
          r={7}
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = "u";
          }}
        />
        <text x={sx(u[0]) + 9} y={sy(u[1]) - 6} className="fill-accent font-mono text-[11px] font-semibold">
          u({fmtNum(u[0])}, {fmtNum(u[1])})
        </text>
      </svg>
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "vector-euclid",
  intuition: (
    <>
      <P>
        Trong Khoa học dữ liệu, một <strong>vector <Tex>{"\\mathbf{x} \\in \\mathbb{R}^n"}</Tex></strong> đồng thời mang
        3 gương mặt: một mũi tên có hướng và độ dài trong hình học, một điểm tọa độ trong không gian đặc trưng, và một
        hồ sơ số hóa của một bức ảnh, một khách hàng hay một câu văn (embedding 768 chiều).
      </P>
      <P>
        <strong>Tích vô hướng (dot product)</strong> là chiếc cầu nối kỳ diệu đưa các khái niệm hình học của không gian
        2D/3D (độ dài, khoảng cách, góc vuông, hình chiếu) lên không gian hàng nghìn chiều nơi mắt người không thể nhìn
        thấy.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Họ chuẩn Lp (Manhattan L₁, Euclid L₂, Chebyshev L∞)",
      tex: "\\|\\mathbf{x}\\|_1 = \\sum |x_i|,\\quad \\|\\mathbf{x}\\|_2 = \\sqrt{\\sum x_i^2},\\quad \\|\\mathbf{x}\\|_\\infty = \\max_i |x_i|",
      body: "Mọi chuẩn đều thỏa 3 tiên đề: dương xác định, thuần nhất dương ‖cx‖ = |c|‖x‖, và bất đẳng thức tam giác ‖x + y‖ ≤ ‖x‖ + ‖y‖.",
    },
    {
      title: "Bất đẳng thức Cauchy–Schwarz (Nền tảng của góc & tương quan)",
      tex: "|\\mathbf{u}\\cdot\\mathbf{v}| \\le \\|\\mathbf{u}\\|_2\\,\\|\\mathbf{v}\\|_2",
      body: "Chính nhờ tỉ số (u·v)/(‖u‖₂‖v‖₂) luôn nằm trong đoạn [−1, 1] nên ta mới có thể định nghĩa góc θ = arccos(...) trong không gian n chiều bất kỳ!",
    },
    {
      title: "Định lý Pythagoras Tổng quát & Khoảng cách vs Góc",
      tex: "\\mathbf{u} \\perp \\mathbf{v} \\iff \\mathbf{u}\\cdot\\mathbf{v}=0 \\iff \\|\\mathbf{u}+\\mathbf{v}\\|_2^2 = \\|\\mathbf{u}\\|_2^2 + \\|\\mathbf{v}\\|_2^2",
      body: "Khoảng cách Euclid ‖u − v‖₂ nhạy với độ lớn (bài báo dài vs câu tóm tắt ngắn có khoảng cách xa), trong khi Cosine Similarity chỉ so sánh góc phương hướng.",
    },
    {
      title: "Không gian Vector trừu tượng (Đa thức, Ma trận, Hàm số)",
      tex: "\\mathcal{P}_2 = \\{a_0 + a_1 t + a_2 t^2\\} \\cong \\mathbb{R}^3",
      body: "Không gian vector không chỉ gồm các cột số: tập các đa thức bậc ≤ n, tập ma trận m×n, hay tập tín hiệu âm thanh liên tục đều là không gian vector vì đóng dưới phép cộng và nhân vô hướng.",
    },
  ],
  formulas: [
    {
      title: "Tích vô hướng, Bất đẳng thức Cauchy–Schwarz & Cosine Similarity",
      caption: "Kéo hai mũi tên u, v trong Lab 03 để xem tích vô hướng và cos θ đổi dấu khi góc vượt qua 90°",
      tex: "\\tok{dot}{\\mathbf{u}\\cdot\\mathbf{v}} = \\sum_{i=1}^n u_i v_i = \\tok{normu}{\\|\\mathbf{u}\\|_2}\\,\\tok{normv}{\\|\\mathbf{v}\\|_2}\\,\\tok{cos}{\\cos\\theta} \\;\\Longrightarrow\\; \\tok{cos}{\\cos\\theta} = \\frac{\\tok{dot}{\\mathbf{u}\\cdot\\mathbf{v}}}{\\tok{normu}{\\|\\mathbf{u}\\|_2}\\,\\tok{normv}{\\|\\mathbf{v}\\|_2}}",
      tokens,
      why: [
        {
          question: <>Tại sao tổng các tích tọa độ <Tex>{"\\sum u_i v_i"}</Tex> lại đúng bằng <Tex>{"\\|\\mathbf{u}\\|_2\\|\\mathbf{v}\\|_2\\cos\\theta"}</Tex>?</>,
          answer: (
            <>
              Áp dụng định lý hàm số cosin cho tam giác tạo bởi <Tex>{"\\mathbf{u}, \\mathbf{v}"}</Tex> và cạnh thứ ba{" "}
              <Tex>{"\\mathbf{u}-\\mathbf{v}"}</Tex>:{" "}
              <Tex>{"\\|\\mathbf{u}-\\mathbf{v}\\|_2^2 = \\|\\mathbf{u}\\|_2^2 + \\|\\mathbf{v}\\|_2^2 - 2\\|\\mathbf{u}\\|_2\\|\\mathbf{v}\\|_2\\cos\\theta"}</Tex>.
              Mặt khác khai triển đại số <Tex>{"(\\mathbf{u}-\\mathbf{v})\\cdot(\\mathbf{u}-\\mathbf{v}) = \\|\\mathbf{u}\\|_2^2 + \\|\\mathbf{v}\\|_2^2 - 2\\mathbf{u}\\cdot\\mathbf{v}"}</Tex>.
              Đồng nhất hai vế suy ra ngay <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = \\|\\mathbf{u}\\|_2\\|\\mathbf{v}\\|_2\\cos\\theta"}</Tex>!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Kiểm tra trực giao",
          title: "Tính độ dài, tích vô hướng và góc giữa u = (3, 4) và v = (4, −3)",
          scenario: <>Cho <Tex>{"\\mathbf{u} = (3, 4)"}</Tex> và <Tex>{"\\mathbf{v} = (4, -3)"}</Tex> trong <Tex>{"\\mathbb{R}^2"}</Tex>.</>,
          steps: [
            <>Độ dài: <Tex>{"\\|\\mathbf{u}\\|_2 = \\sqrt{3^2+4^2} = 5"}</Tex> và <Tex>{"\\|\\mathbf{v}\\|_2 = \\sqrt{4^2+(-3)^2} = 5"}</Tex>.</>,
            <>Tích vô hướng: <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = 3(4) + 4(-3) = 0"}</Tex>.</>,
          ],
          result: <><Tex>{"\\cos\\theta = 0 \\implies \\theta = 90^\\circ"}</Tex> (hai vector vuông góc hoàn hảo).</>,
        },
        {
          tag: "Góc nhìn Dữ liệu",
          title: "So sánh Khoảng cách Euclid và Cosine Similarity cho hai văn bản",
          scenario: (
            <>
              Văn bản ngắn A có vector tần suất từ <Tex>{"\\mathbf{u} = (1, 2)"}</Tex>; văn bản dài B lặp lại cùng nội
              dung gấp 10 lần nên có <Tex>{"\\mathbf{v} = (10, 20)"}</Tex>.
            </>
          ),
          steps: [
            <>Khoảng cách Euclid: <Tex>{"\\|\\mathbf{u}-\\mathbf{v}\\|_2 = \\sqrt{(-9)^2 + (-18)^2} = \\sqrt{405} \\approx 20.12"}</Tex> (rất xa!).</>,
            <>Cosine Similarity: <Tex>{"\\cos\\theta = \\frac{10 + 40}{\\sqrt{5}\\cdot\\sqrt{500}} = \\frac{50}{50} = 1.0"}</Tex>.</>,
          ],
          result: <>Cosine Similarity nhận diện chính xác hai văn bản trùng chủ đề 100% (<Tex>{"\\cos\\theta = 1"}</Tex>) bất chấp độ dài ngắn khác nhau.</>,
        },
      ],
    },
    {
      title: "Hình chiếu Vuông góc & Chuẩn Vector Lp",
      caption: "Phần dư u − projᵥ(u) luôn vuông góc với v và cho khoảng cách ngắn nhất từ u tới đường thẳng chứa v",
      tex: "\\tok{proj}{\\operatorname{proj}_{\\mathbf{v}}(\\mathbf{u})} = \\frac{\\tok{dot}{\\mathbf{u}\\cdot\\mathbf{v}}}{\\|\\mathbf{v}\\|_2^2}\\,\\mathbf{v}, \\qquad \\tok{lp}{\\|\\mathbf{u}\\|_p} = \\left(\\sum_{i=1}^n |u_i|^p\\right)^{1/p}",
      tokens,
      why: [
        {
          question: <>Tại sao hệ số của hình chiếu lại có <Tex>{"\\|\\mathbf{v}\\|_2^2 = \\mathbf{v}\\cdot\\mathbf{v}"}</Tex> ở mẫu số?</>,
          answer: (
            <>
              Ta tìm điểm <Tex>{"c\\mathbf{v}"}</Tex> trên đường thẳng chứa <Tex>{"\\mathbf{v}"}</Tex> sao cho đoạn nối{" "}
              <Tex>{"\\mathbf{u} - c\\mathbf{v}"}</Tex> vuông góc với <Tex>{"\\mathbf{v}"}</Tex>, tức là{" "}
              <Tex>{"(\\mathbf{u} - c\\mathbf{v})\\cdot\\mathbf{v} = 0 \\iff \\mathbf{u}\\cdot\\mathbf{v} - c(\\mathbf{v}\\cdot\\mathbf{v}) = 0 \\iff c = \\frac{\\mathbf{u}\\cdot\\mathbf{v}}{\\mathbf{v}\\cdot\\mathbf{v}}"}</Tex>!
              Nhờ chia cho <Tex>{"\\|\\mathbf{v}\\|_2^2"}</Tex>, nếu ta kéo dài <Tex>{"\\mathbf{v}"}</Tex> gấp 5 lần thì
              hình chiếu <Tex>{"\\operatorname{proj}_{\\mathbf{v}}(\\mathbf{u})"}</Tex> vẫn đứng yên không đổi.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tính hình chiếu",
          title: "Chiếu u = (3, 4) lên v = (1, 2) và kiểm tra phần dư",
          scenario: <>Tìm hình chiếu vuông góc và khoảng cách từ điểm <Tex>{"(3, 4)"}</Tex> tới đường thẳng sinh bởi <Tex>{"\\mathbf{v} = (1, 2)"}</Tex>.</>,
          steps: [
            <>Tính <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = 3(1) + 4(2) = 11"}</Tex> và <Tex>{"\\|\\mathbf{v}\\|_2^2 = 1^2 + 2^2 = 5"}</Tex>.</>,
            <>Hình chiếu: <Tex>{"\\hat{\\mathbf{u}} = \\frac{11}{5}(1, 2) = (2.2,\\, 4.4)"}</Tex>.</>,
            <>Phần dư: <Tex>{"\\mathbf{r} = \\mathbf{u} - \\hat{\\mathbf{u}} = (0.8,\\, -0.4)"}</Tex> (kiểm tra <Tex>{"\\mathbf{r}\\cdot\\mathbf{v} = 0.8 - 0.8 = 0"}</Tex>).</>,
          ],
          result: <>Hình chiếu là <Tex>{"(2.2,\\, 4.4)"}</Tex> và khoảng cách vuông góc là <Tex>{"\\|\\mathbf{r}\\|_2 = \\sqrt{0.8} \\approx 0.894"}</Tex>.</>,
        },
        {
          tag: "So sánh 3 chuẩn",
          title: "Tính chuẩn L₁, L₂, L∞ cho cùng vector u = (3, −4, 0)",
          scenario: <>So sánh thứ tự độ lớn của 3 chuẩn phổ biến nhất trên <Tex>{"\\mathbf{u} = (3, -4, 0)"}</Tex>.</>,
          steps: [
            <>Chuẩn <Tex>{"L_1"}</Tex>: <Tex>{"|3| + |-4| + |0| = 7"}</Tex>.</>,
            <>Chuẩn <Tex>{"L_2"}</Tex>: <Tex>{"\\sqrt{9 + 16 + 0} = 5"}</Tex>.</>,
            <>Chuẩn <Tex>{"L_\\infty"}</Tex>: <Tex>{"\\max(3, 4, 0) = 4"}</Tex>.</>,
          ],
          result: <>Luôn thỏa bất đẳng thức thứ tự chuẩn: <Tex>{"\\|\\mathbf{u}\\|_\\infty \\le \\|\\mathbf{u}\\|_2 \\le \\|\\mathbf{u}\\|_1"}</Tex> (<Tex>{"4 \\le 5 \\le 7"}</Tex>).</>,
        },
      ],
    },
  ],
  lab: <VectorProjectionLab />,
  experiments: [
    <>Kéo mũi tên <Tex>{"\\mathbf{u}"}</Tex> quay tròn quanh gốc tọa độ: quan sát đoạn phần dư đứt nét xanh lá luôn giữ góc vuông 90° với đường thẳng chứa <Tex>{"\\mathbf{v}"}</Tex>.</>,
    <>Bấm <strong>Cùng hướng (cos=1)</strong> rồi kéo dài <Tex>{"\\mathbf{v}"}</Tex>: khoảng cách <Tex>{"\\|\\mathbf{u}-\\mathbf{v}\\|_2"}</Tex> thay đổi nhưng <Tex>{"\\cos\\theta"}</Tex> giữ cứng bằng 1.000.</>,
    <>Chuyển đổi qua lại giữa <strong>L₁ Thoi · L₂ Tròn · L∞ Vuông</strong> để hiểu hình dáng quả cầu chuẩn dùng trong điều chuẩn Lasso/Ridge và tấn công đối kháng.</>,
    <>Đưa góc <Tex>{"\\theta > 90^\\circ"}</Tex>: xem hình chiếu <Tex>{"\\operatorname{proj}_{\\mathbf{v}}(\\mathbf{u})"}</Tex> nhảy sang tia đối của <Tex>{"\\mathbf{v}"}</Tex> vì hệ số <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} < 0"}</Tex>.</>,
  ],
  mlApplications: [
    {
      domain: "Vector Database & RAG",
      title: "Tìm kiếm Ngữ nghĩa bằng Cosine Similarity",
      formulaTex: "\\operatorname{score}(\\mathbf{q}, \\mathbf{d}_i) = \\frac{\\mathbf{q}^T\\mathbf{d}_i}{\\|\\mathbf{q}\\|_2\\|\\mathbf{d}_i\\|_2}",
      description:
        "Khi bạn đặt câu hỏi cho hệ thống AI nội bộ (RAG), câu hỏi được nhúng thành vector q và đối chiếu tích vô hướng với hàng triệu đoạn tài liệu đã chuẩn hóa độ dài bằng 1.",
    },
    {
      domain: "Chọn lọc Đặc trưng (Lasso vs Ridge)",
      title: "Hình thoi chuẩn L₁ tạo nghiệm thưa (Feature Selection)",
      formulaTex: "\\min_{\\mathbf{w}} J(\\mathbf{w}) \\;\\text{s.t.}\\; \\|\\mathbf{w}\\|_1 \\le t",
      description:
        "Như bạn thấy trong Lab 03, quả cầu L₁ có các đỉnh nhọn nằm đúng trên các trục tọa độ, khiến đường đồng mức hàm mất mát dễ chạm vào nơi nhiều trọng số w_j = 0.",
    },
    {
      domain: "An toàn AI (Adversarial Robustness)",
      title: "Nhiễu đối kháng bị chặn bởi chuẩn L∞",
      formulaTex: "\\|\\mathbf{x}_{\\text{adv}} - \\mathbf{x}\\|_\\infty \\le \\epsilon = \\frac{8}{255}",
      description:
        "Chuẩn L∞ đảm bảo KHÔNG một điểm ảnh đơn lẻ nào bị thay đổi quá 8 mức xám — mắt người không nhận ra khác biệt nhưng đủ đánh lừa bộ phân loại ảnh chưa phòng vệ.",
    },
  ],
  exercises: [
    {
      title: "Chuẩn hóa vector đơn vị và tính góc",
      level: "Cơ bản",
      formulaTex: "\\hat{\\mathbf{u}} = \\mathbf{u}/\\|\\mathbf{u}\\|_2",
      question: (
        <>
          Cho <Tex>{"\\mathbf{u} = (1, 2, 2)"}</Tex> và <Tex>{"\\mathbf{v} = (2, 1, -2)"}</Tex>. Chuẩn hóa hai vector về
          độ dài 1 và tính góc <Tex>{"\\theta"}</Tex> giữa chúng.
        </>
      ),
      hint: <>Tính <Tex>{"\\|\\mathbf{u}\\|_2"}</Tex>, <Tex>{"\\|\\mathbf{v}\\|_2"}</Tex> và <Tex>{"\\mathbf{u}\\cdot\\mathbf{v}"}</Tex>.</>,
      steps: [
        <>Ta có <Tex>{"\\|\\mathbf{u}\\|_2 = \\sqrt{1+4+4} = 3"}</Tex> nên <Tex>{"\\hat{\\mathbf{u}} = (\\frac{1}{3}, \\frac{2}{3}, \\frac{2}{3})"}</Tex>; tương tự <Tex>{"\\|\\mathbf{v}\\|_2 = 3"}</Tex> nên <Tex>{"\\hat{\\mathbf{v}} = (\\frac{2}{3}, \\frac{1}{3}, -\\frac{2}{3})"}</Tex>.</>,
        <>Tích vô hướng: <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = 2 + 2 - 4 = 0"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\hat{\\mathbf{u}} = \\frac{1}{3}(1,2,2)"}</Tex>, <Tex>{"\\hat{\\mathbf{v}} = \\frac{1}{3}(2,1,-2)"}</Tex>, và <Tex>{"\\theta = 90^\\circ"}</Tex>.</>,
    },
    {
      title: "Tìm điểm gần nhất trên đường thẳng bằng hình chiếu vuông góc",
      level: "Vận dụng",
      formulaTex: "\\operatorname{proj}_{\\mathbf{v}}(\\mathbf{u})",
      question: (
        <>
          Trong <Tex>{"\\mathbb{R}^3"}</Tex>, tìm điểm trên đường thẳng <Tex>{"d = \\operatorname{span}\\{(1, 1, 2)\\}"}</Tex>{" "}
          nằm gần điểm <Tex>{"\\mathbf{u} = (3, 1, 4)"}</Tex> nhất.
        </>
      ),
      hint: <>Điểm gần nhất chính là hình chiếu vuông góc của <Tex>{"\\mathbf{u}"}</Tex> lên <Tex>{"\\mathbf{v}=(1,1,2)"}</Tex>.</>,
      steps: [
        <>Tính <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = 3(1) + 1(1) + 4(2) = 12"}</Tex> và <Tex>{"\\|\\mathbf{v}\\|_2^2 = 1 + 1 + 4 = 6"}</Tex>.</>,
        <>Hệ số chiếu <Tex>{"c = \\frac{12}{6} = 2"}</Tex>, suy ra điểm hình chiếu là <Tex>{"2(1, 1, 2) = (2, 2, 4)"}</Tex>.</>,
      ],
      answer: <>Điểm gần nhất là <Tex>{"(2, 2, 4)"}</Tex> với khoảng cách ngắn nhất <Tex>{"\\|(1,-1,0)\\|_2 = \\sqrt{2}"}</Tex>.</>,
    },
    {
      title: "Chứng minh liên hệ giữa Khoảng cách Euclid và Cosine Similarity trên vector đơn vị",
      level: "Nâng cao",
      formulaTex: "\\|\\hat{\\mathbf{u}} - \\hat{\\mathbf{v}}\\|_2^2 = 2(1 - \\cos\\theta)",
      question: (
        <>
          Giả sử hai vector <Tex>{"\\hat{\\mathbf{u}}, \\hat{\\mathbf{v}} \\in \\mathbb{R}^d"}</Tex> đã được chuẩn hóa{" "}
          <Tex>{"\\|\\hat{\\mathbf{u}}\\|_2 = \\|\\hat{\\mathbf{v}}\\|_2 = 1"}</Tex>. Chứng minh{" "}
          <Tex>{"\\|\\hat{\\mathbf{u}} - \\hat{\\mathbf{v}}\\|_2^2 = 2(1 - \\cos\\theta)"}</Tex>. Hệ quả gì cho bài toán KNN?
        </>
      ),
      hint: <>Khai triển <Tex>{"(\\hat{\\mathbf{u}} - \\hat{\\mathbf{v}})\\cdot(\\hat{\\mathbf{u}} - \\hat{\\mathbf{v}})"}</Tex>.</>,
      steps: [
        <>Khai triển tích vô hướng: <Tex>{"\\|\\hat{\\mathbf{u}} - \\hat{\\mathbf{v}}\\|_2^2 = \\|\\hat{\\mathbf{u}}\\|_2^2 + \\|\\hat{\\mathbf{v}}\\|_2^2 - 2\\hat{\\mathbf{u}}\\cdot\\hat{\\mathbf{v}}"}</Tex>.</>,
        <>Thay <Tex>{"\\|\\hat{\\mathbf{u}}\\|_2^2 = \\|\\hat{\\mathbf{v}}\\|_2^2 = 1"}</Tex> và <Tex>{"\\hat{\\mathbf{u}}\\cdot\\hat{\\mathbf{v}} = \\cos\\theta"}</Tex> được <Tex>{"2 - 2\\cos\\theta = 2(1 - \\cos\\theta)"}</Tex>.</>,
        <>Vì hàm giảm đơn điệu theo <Tex>{"\\cos\\theta"}</Tex>, cực tiểu hóa khoảng cách Euclid trên vector đơn vị hoàn toàn tương đương cực đại hóa Cosine Similarity!</>,
      ],
      answer: <>Khi dữ liệu đã chuẩn hóa <Tex>{"L_2"}</Tex>, tìm láng giềng gần nhất theo Euclid cho <strong>cùng thứ tự xếp hạng</strong> với tìm kiếm Cosine Similarity.</>,
    },
    {
      title: "Độ lệch kỳ vọng tích vô hướng trong cơ chế Scaled Dot-Product Attention",
      level: "Ứng dụng ML",
      formulaTex: "\\dfrac{\\mathbf{q}\\cdot\\mathbf{k}}{\\sqrt{d_k}}",
      question: (
        <>
          Giả sử các thành phần <Tex>{"q_i, k_i"}</Tex> độc lập có kỳ vọng 0 và phương sai 1 (<Tex>{"i=1,\\dots,d_k"}</Tex>
          ). Tính phương sai của tích vô hướng <Tex>{"\\mathbf{q}\\cdot\\mathbf{k}"}</Tex> và giải thích vì sao Transformer
          phải chia cho <Tex>{"\\sqrt{d_k}"}</Tex>.
        </>
      ),
      hint: <>Tính <Tex>{"\\operatorname{Var}(\\sum_{i=1}^{d_k} q_i k_i)"}</Tex> của tổng các biến ngẫu nhiên độc lập.</>,
      steps: [
        <>Mỗi số hạng <Tex>{"z_i = q_i k_i"}</Tex> có <Tex>{"\\mathbb{E}[z_i] = 0"}</Tex> và <Tex>{"\\operatorname{Var}(z_i) = \\mathbb{E}[q_i^2]\\mathbb{E}[k_i^2] = 1\\cdot 1 = 1"}</Tex>.</>,
        <>Tổng <Tex>{"d_k"}</Tex> biến độc lập có phương sai <Tex>{"\\operatorname{Var}(\\mathbf{q}\\cdot\\mathbf{k}) = d_k"}</Tex> (độ lệch chuẩn <Tex>{"\\sqrt{d_k}"}</Tex>).</>,
        <>Nếu <Tex>{"d_k = 512"}</Tex>, tích vô hướng dao động tới <Tex>{"\\pm 22.6"}</Tex> làm hàm Softmax bão hòa và đạo hàm triệt tiêu về 0; chia cho <Tex>{"\\sqrt{d_k}"}</Tex> đưa phương sai trở lại đúng bằng 1!</>,
      ],
      answer: <><Tex>{"\\operatorname{Var}(\\mathbf{q}\\cdot\\mathbf{k}) = d_k"}</Tex>; chia cho <Tex>{"\\sqrt{d_k}"}</Tex> giữ phương sai bằng 1 để tránh bão hòa Softmax.</>,
    },
  ],
  takeaways: [
    <>Tích vô hướng <Tex>{"\\mathbf{u}\\cdot\\mathbf{v} = \\|\\mathbf{u}\\|_2\\|\\mathbf{v}\\|_2\\cos\\theta"}</Tex> mã hóa đồng thời độ dài lẫn góc tương quan giữa hai vector.</>,
    <>Cosine Similarity bất biến với phép nhân dương, lý tưởng cho embedding văn bản và hệ gợi ý.</>,
    <>Hình chiếu vuông góc <Tex>{"\\operatorname{proj}_{\\mathbf{v}}(\\mathbf{u}) = \\frac{\\mathbf{u}\\cdot\\mathbf{v}}{\\|\\mathbf{v}\\|_2^2}\\mathbf{v}"}</Tex> cho điểm xấp xỉ gần nhất theo chuẩn Euclid.</>,
    <>Lựa chọn chuẩn (<Tex>{"L_1, L_2, L_\\infty"}</Tex>) quyết định hình học miền ràng buộc và tính thưa của nghiệm tối ưu trong Machine Learning.</>,
  ],
};

export default function Topic03Vectors() {
  return <CompleteTopic data={data} />;
}
