"use client";

import { useEffect, useMemo, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented, Slider } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { eigen2x2, fmtNum, mat2Vec, powerTrajectory2D, type Mat2, type Vec2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  v: { label: "Vector riêng v ≠ 0", desc: "Hướng đặc biệt mà A chỉ kéo dãn/co lại/lật, không xoay lệch. Đường sáng màu trong Lab.", live: "vecs", color: ACCENT },
  lam: { label: "Trị riêng λ", desc: "Hệ số co giãn dọc theo vector riêng: |λ|>1 kéo dài, |λ|<1 co lại, λ<0 lật chiều.", live: "lams", color: CORAL },
  char: { label: "Phương trình đặc trưng", desc: "det(A − λI) = 0: A − λI phải suy biến thì mới có v ≠ 0 bị ép về 0.", color: PURPLE },
  P: { label: "Ma trận P = [v₁ v₂]", desc: "Đổi sang hệ trục riêng, nơi A chỉ còn là phép co giãn từng trục.", color: ACCENT },
  D: { label: "Ma trận chéo D = diag(λ₁, λ₂)", desc: "Lũy thừa ma trận chéo chỉ là lũy thừa từng phần tử đường chéo.", color: GREEN },
  k: { label: "Số bước lặp k", desc: "Sau nhiều bước, thành phần theo λ lớn nhất áp đảo mọi thứ khác.", live: "k", color: PURPLE },
};

const PRESETS: { id: string; label: string; A: Mat2 }[] = [
  { id: "slide", label: "Slide [[1,3],[2,2]]", A: [[1, 3], [2, 2]] },
  { id: "sym", label: "Đối xứng [[2,1],[1,2]]", A: [[2, 1], [1, 2]] },
  { id: "rot", label: "Quay 90° (λ phức)", A: [[0, -1], [1, 0]] },
  { id: "shear", label: "Trượt (thiếu vector)", A: [[1, 1], [0, 1]] },
];

function EigenLab() {
  const store = useLiveStore();
  const [mode, setMode] = useState<"sweep" | "markov">("sweep");
  const [A, setA] = useState<Mat2>([[2, 1], [1, 2]]);
  const [angle, setAngle] = useState(20);
  const [stay, setStay] = useState(0.9);
  const [back, setBack] = useState(0.3);
  const [k, setK] = useState(0);

  const eig = useMemo(() => eigen2x2(A), [A]);
  const x: Vec2 = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  const Ax = mat2Vec(A, x);
  const cross = x[0] * Ax[1] - x[1] * Ax[0];
  const aligned = Math.abs(cross) < 0.04 * Math.hypot(Ax[0], Ax[1]) + 1e-6 && Math.hypot(Ax[0], Ax[1]) > 1e-6;

  // Markov: state = [P(Hà Nội), P(TP.HCM)]
  const M: Mat2 = [
    [stay, back],
    [1 - stay, 1 - back],
  ];
  const traj = useMemo(() => powerTrajectory2D(M, [1, 0], 30), [stay, back]); // eslint-disable-line react-hooks/exhaustive-deps
  const steady: Vec2 = [back / (1 - stay + back), (1 - stay) / (1 - stay + back)];
  const cur = traj[Math.min(k, traj.length - 1)];

  useEffect(() => {
    store.setValues({
      lams: eig.eigenvalues ? `${fmtNum(eig.eigenvalues[0])}, ${fmtNum(eig.eigenvalues[1])}` : "phức (không thực)",
      vecs: eig.eigenvectors.map((v) => `(${fmtNum(v[0])}, ${fmtNum(v[1])})`).join(" · ") || "không có",
      k: String(k),
    });
  }, [store, eig, k]);

  const VB = 380;
  const O = 190;
  const K = 52;
  const sx = (v: number) => O + v * K;
  const sy = (v: number) => O - v * K;

  return (
    <LabShell
      code="LAB 08"
      title={mode === "sweep" ? "Săn Vector riêng: quay x và quan sát Ax" : "Chuỗi Markov: Aᵏx₀ hội tụ về vector riêng λ = 1"}
      badge={
        mode === "sweep" ? (
          aligned ? (
            <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">Ax ∥ x — đã tìm thấy vector riêng!</span>
          ) : (
            <span className="rounded-full bg-paper-2 px-2.5 py-0.5 text-[11px] text-muted">Ax lệch hướng x</span>
          )
        ) : (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">k = {k}</span>
        )
      }
      hint={mode === "sweep" ? "Kéo thanh góc để quay vector đơn vị x quanh vòng tròn" : "Bấm +1 bước hoặc +10 để nhân thêm ma trận chuyển trạng thái"}
      toolbar={
        mode === "sweep" ? (
          PRESETS.map((p) => (
            <LabButton key={p.id} onClick={() => setA(p.A)}>
              {p.label}
            </LabButton>
          ))
        ) : (
          <>
            <LabButton variant="primary" onClick={() => setK((v) => Math.min(30, v + 1))}>+1 bước</LabButton>
            <LabButton onClick={() => setK((v) => Math.min(30, v + 10))}>+10</LabButton>
            <LabButton onClick={() => setK(0)}>↺ k = 0</LabButton>
          </>
        )
      }
      controls={
        <>
          <Segmented
            value={mode}
            onChange={(m) => {
              setMode(m);
              setK(0);
            }}
            options={[
              { value: "sweep", label: "Săn vector riêng" },
              { value: "markov", label: "Markov / PageRank" },
            ]}
          />
          {mode === "sweep" ? (
            <Slider label="Góc của x" value={angle} min={0} max={360} step={1} format={(v) => `${v.toFixed(0)}°`} onChange={setAngle} />
          ) : (
            <>
              <Slider label="P(ở lại Hà Nội)" value={stay} min={0.5} max={0.98} step={0.01} onChange={(v) => { setStay(v); setK(0); }} />
              <Slider label="P(TP.HCM → Hà Nội)" value={back} min={0.02} max={0.6} step={0.01} onChange={(v) => { setBack(v); setK(0); }} />
            </>
          )}
        </>
      }
      stats={
        mode === "sweep"
          ? [
              { label: "Trị riêng λ", value: eig.eigenvalues ? `${fmtNum(eig.eigenvalues[0])}, ${fmtNum(eig.eigenvalues[1])}` : "phức", tok: "lam", color: CORAL },
              { label: "Số vector riêng độc lập", value: String(eig.eigenvectors.length), tok: "v", color: ACCENT },
              { label: "trace = λ₁ + λ₂", value: fmtNum(eig.trace) },
              { label: "det = λ₁·λ₂", value: fmtNum(eig.det) },
              { label: "Chéo hóa được?", value: eig.eigenvectors.length === 2 ? "Có" : "Không", color: eig.eigenvectors.length === 2 ? GREEN : CORAL },
            ]
          : [
              { label: "Phân phối sau k bước", value: `HN ${fmtNum(cur[0] * 100, 1)}% · HCM ${fmtNum(cur[1] * 100, 1)}%`, tok: "k" },
              { label: "Trạng thái dừng π", value: `HN ${fmtNum(steady[0] * 100, 1)}% · HCM ${fmtNum(steady[1] * 100, 1)}%`, color: GREEN },
              { label: "Trị riêng thứ hai λ₂", value: fmtNum(stay - back, 3), color: PURPLE },
            ]
      }
    >
      {mode === "sweep" ? (
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
          {Array.from({ length: 7 }, (_, i) => i - 3).map((g) => (
            <g key={g}>
              <line x1={sx(g)} y1={12} x2={sx(g)} y2={VB - 12} stroke="var(--line)" strokeWidth={g === 0 ? 1.3 : 0.6} />
              <line x1={12} y1={sy(g)} x2={VB - 12} y2={sy(g)} stroke="var(--line)" strokeWidth={g === 0 ? 1.3 : 0.6} />
            </g>
          ))}
          {/* image of the unit circle = ellipse */}
          <polyline
            points={Array.from({ length: 73 }, (_, i) => {
              const t = (i / 72) * Math.PI * 2;
              const p = mat2Vec(A, [Math.cos(t), Math.sin(t)]);
              return `${sx(p[0]).toFixed(2)},${sy(p[1]).toFixed(2)}`;
            }).join(" ")}
            fill="var(--purple)"
            fillOpacity={0.06}
            stroke="var(--purple)"
            strokeOpacity={0.5}
            strokeDasharray="4 3"
          />
          <circle cx={O} cy={O} r={K} fill="none" stroke="var(--muted)" strokeOpacity={0.5} strokeDasharray="2 3" />
          {/* eigen directions */}
          {eig.eigenvectors.map((v, i) => (
            <line key={i} x1={sx(-4 * v[0])} y1={sy(-4 * v[1])} x2={sx(4 * v[0])} y2={sy(4 * v[1])} stroke="var(--green)" strokeWidth={2.4} strokeOpacity={0.45} />
          ))}
          {/* x and Ax */}
          <line x1={O} y1={O} x2={sx(x[0])} y2={sy(x[1])} stroke="var(--accent)" strokeWidth={3} />
          <circle cx={sx(x[0])} cy={sy(x[1])} r={5} fill="var(--accent)" />
          <text x={sx(x[0]) + 7} y={sy(x[1]) - 6} className="fill-accent font-mono text-[11px] font-semibold">x</text>
          <line x1={O} y1={O} x2={sx(Ax[0])} y2={sy(Ax[1])} stroke={aligned ? "var(--green)" : "var(--coral)"} strokeWidth={3.2} />
          <circle cx={sx(Ax[0])} cy={sy(Ax[1])} r={aligned ? 8 : 5.5} fill={aligned ? "var(--green)" : "var(--coral)"} className="transition-all duration-300" />
          <text x={sx(Ax[0]) + 8} y={sy(Ax[1]) + 4} className="fill-coral font-mono text-[11px] font-semibold">Ax</text>
        </svg>
      ) : (
        <div className="flex min-h-[340px] flex-col justify-center gap-5 p-6">
          {[
            { name: "Hà Nội", val: cur[0], target: steady[0], color: "var(--accent)" },
            { name: "TP.HCM", val: cur[1], target: steady[1], color: "var(--coral)" },
          ].map((row) => (
            <div key={row.name}>
              <div className="mb-1 flex justify-between text-xs text-ink-2">
                <span className="font-semibold">{row.name}</span>
                <span className="font-mono">{fmtNum(row.val * 100, 1)}%</span>
              </div>
              <div className="relative h-5 overflow-hidden rounded-full bg-paper-2">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${row.val * 100}%`, background: row.color }} />
                <div className="absolute top-0 h-full w-0.5 bg-green" style={{ left: `${row.target * 100}%` }} title="Trạng thái dừng" />
              </div>
            </div>
          ))}
          <svg viewBox="0 0 320 90" className="w-full">
            <line x1={10} y1={80} x2={310} y2={80} stroke="var(--line)" />
            <line x1={10} y1={80 - steady[0] * 70} x2={310} y2={80 - steady[0] * 70} stroke="var(--green)" strokeDasharray="4 3" />
            <polyline
              points={traj.slice(0, k + 1).map((p, i) => `${10 + i * 10},${80 - p[0] * 70}`).join(" ")}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={2}
            />
          </svg>
          <p className="text-center text-xs text-muted">
            Vạch xanh lá là vector riêng ứng với <Tex>{"\\lambda_1 = 1"}</Tex>; sai lệch giảm theo <Tex>{"|\\lambda_2|^k"}</Tex>.
          </p>
        </div>
      )}
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "tri-rieng-cheo-hoa",
  intuition: (
    <>
      <P>
        Khi áp một ma trận lên không gian, hầu hết vector bị <strong>xoay lệch hướng</strong>. Nhưng tồn tại vài hướng đặc
        biệt chỉ bị kéo dài hoặc co lại tại chỗ — đó là các <strong>vector riêng</strong>, và hệ số co giãn là{" "}
        <strong>trị riêng</strong>. Chúng là “bộ xương” của phép biến đổi.
      </P>
      <P>
        Nếu có đủ vector riêng làm cơ sở, ta nhìn <Tex>{"\\mathbf{A}"}</Tex> từ hệ trục riêng thì nó chỉ còn là ma trận chéo:{" "}
        <Tex>{"\\mathbf{A} = \\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1}"}</Tex>. Lúc đó <Tex>{"\\mathbf{A}^{100}"}</Tex> tính
        trong nháy mắt và hành vi dài hạn của mọi hệ động lực đều đọc được từ trị riêng lớn nhất.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Trace và Determinant qua trị riêng",
      tex: "\\operatorname{tr}(\\mathbf{A}) = \\sum\\lambda_i, \\qquad \\det(\\mathbf{A}) = \\prod\\lambda_i",
      body: "Kiểm tra nhanh kết quả tính tay: với ma trận 2×2, λ là nghiệm của λ² − tr(A)λ + det(A) = 0.",
    },
    {
      title: "Bội đại số vs bội hình học",
      tex: "1 \\le \\dim\\operatorname{Null}(\\mathbf{A}-\\lambda\\mathbf{I}) \\le \\text{bội nghiệm của }\\lambda",
      body: "Ma trận trượt [[1,1],[0,1]] có λ = 1 bội 2 nhưng chỉ một hướng riêng — thiếu vector nên không chéo hóa được.",
    },
    {
      title: "Ma trận đồng dạng B = P⁻¹AP",
      tex: "\\det(\\mathbf{B}-\\lambda\\mathbf{I}) = \\det(\\mathbf{A}-\\lambda\\mathbf{I})",
      body: "Cùng một phép biến đổi viết trong hai hệ tọa độ khác nhau: chung trị riêng, trace, det, hạng.",
    },
    {
      title: "Trị riêng phức = phép quay",
      tex: "\\mathbf{R}_{90^\\circ}: \\lambda^2 + 1 = 0 \\implies \\lambda = \\pm i",
      body: "Không vector thực nào giữ nguyên hướng khi quay 90°, nên không có trị riêng thực. Phần ảo cho biết tốc độ xoay.",
    },
  ],
  formulas: [
    {
      title: "Định nghĩa & Phương trình đặc trưng",
      caption: "Quay x trong Lab đến khi Ax trùng phương x: lúc đó x là vector riêng",
      tex: "\\mathbf{A}\\tok{v}{\\mathbf{v}} = \\tok{lam}{\\lambda}\\tok{v}{\\mathbf{v}} \\iff (\\mathbf{A} - \\lambda\\mathbf{I})\\mathbf{v} = \\mathbf{0} \\iff \\tok{char}{\\det(\\mathbf{A} - \\lambda\\mathbf{I}) = 0}",
      tokens,
      why: [
        {
          question: <>Tại sao phải giải det(A − λI) = 0 mà không giải trực tiếp Av = λv?</>,
          answer: (
            <>
              Phương trình <Tex>{"(\\mathbf{A}-\\lambda\\mathbf{I})\\mathbf{v}=\\mathbf{0}"}</Tex> luôn có nghiệm tầm thường{" "}
              <Tex>{"\\mathbf{v}=\\mathbf{0}"}</Tex>. Muốn có thêm <Tex>{"\\mathbf{v}\\ne\\mathbf{0}"}</Tex>, ma trận{" "}
              <Tex>{"\\mathbf{A}-\\lambda\\mathbf{I}"}</Tex> phải có hạt nhân khác 0, tức suy biến — tương đương định thức bằng 0.
              Đây là phương trình chỉ chứa ẩn <Tex>{"\\lambda"}</Tex>, tách bài toán thành hai bước gọn.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Ví dụ Slide NEU",
          title: "A = [[1,3],[2,2]]",
          scenario: <>Tìm trị riêng và vector riêng.</>,
          steps: [
            <><Tex>{"\\det\\begin{bmatrix}1-\\lambda & 3\\\\ 2 & 2-\\lambda\\end{bmatrix} = \\lambda^2 - 3\\lambda - 4 = (\\lambda-4)(\\lambda+1)"}</Tex>.</>,
            <><Tex>{"\\lambda=4"}</Tex>: <Tex>{"-3x+3y=0 \\Rightarrow \\mathbf{v}_1 = (1,1)"}</Tex>.</>,
            <><Tex>{"\\lambda=-1"}</Tex>: <Tex>{"2x+3y=0 \\Rightarrow \\mathbf{v}_2 = (-3,2)"}</Tex>.</>,
          ],
          result: <>Kiểm tra: tổng <Tex>{"4 + (-1) = 3 = \\operatorname{tr}"}</Tex>, tích <Tex>{"-4 = \\det"}</Tex>.</>,
        },
        {
          tag: "Ma trận tam giác",
          title: "Trị riêng nằm sẵn trên đường chéo",
          scenario: <><Tex>{"\\mathbf{A} = \\begin{bmatrix}3 & 5\\\\ 0 & -2\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <><Tex>{"\\det(\\mathbf{A}-\\lambda\\mathbf{I}) = (3-\\lambda)(-2-\\lambda)"}</Tex>.</>,
            <>Nên <Tex>{"\\lambda_1 = 3,\\; \\lambda_2 = -2"}</Tex> — đọc thẳng từ đường chéo.</>,
          ],
          result: <>Với ma trận tam giác, trị riêng là các phần tử đường chéo.</>,
        },
      ],
    },
    {
      title: "Chéo hóa & Lũy thừa ma trận",
      caption: "Chuyển Lab sang Markov để thấy Aᵏx₀ hội tụ về vector riêng của λ = 1",
      tex: "\\mathbf{A} = \\tok{P}{\\mathbf{P}}\\tok{D}{\\mathbf{D}}\\tok{P}{\\mathbf{P}}^{-1} \\implies \\mathbf{A}^{\\tok{k}{k}} = \\mathbf{P}\\mathbf{D}^{k}\\mathbf{P}^{-1} = \\mathbf{P}\\begin{bmatrix}\\lambda_1^k & 0\\\\ 0 & \\lambda_2^k\\end{bmatrix}\\mathbf{P}^{-1}",
      tokens,
      why: [
        {
          question: <>Tại sao các ma trận P⁻¹ ở giữa lại triệt tiêu khi lũy thừa?</>,
          answer: (
            <>
              <Tex>{"\\mathbf{A}^2 = \\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1}\\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1} = \\mathbf{P}\\mathbf{D}^2\\mathbf{P}^{-1}"}</Tex>{" "}
              vì <Tex>{"\\mathbf{P}^{-1}\\mathbf{P} = \\mathbf{I}"}</Tex>. Ý nghĩa: đổi sang hệ trục riêng một lần, co giãn{" "}
              <Tex>{"k"}</Tex> lần dọc từng trục, rồi đổi về.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tính A¹⁰",
          title: "A = [[2,1],[1,2]]",
          scenario: <>Trị riêng 3 và 1, vector riêng (1,1) và (1,−1).</>,
          steps: [
            <><Tex>{"\\mathbf{P} = \\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix},\\; \\mathbf{P}^{-1} = \\tfrac{1}{2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}"}</Tex>.</>,
            <><Tex>{"\\mathbf{A}^{10} = \\tfrac{1}{2}\\begin{bmatrix}3^{10}+1 & 3^{10}-1\\\\ 3^{10}-1 & 3^{10}+1\\end{bmatrix}"}</Tex>.</>,
          ],
          result: <><Tex>{"\\mathbf{A}^{10} = \\begin{bmatrix}29525 & 29524\\\\ 29524 & 29525\\end{bmatrix}"}</Tex> mà không cần 9 phép nhân.</>,
        },
        {
          tag: "Fibonacci",
          title: "Công thức đóng của dãy Fibonacci",
          scenario: <><Tex>{"\\begin{bmatrix}F_{k+1}\\\\F_k\\end{bmatrix} = \\begin{bmatrix}1&1\\\\1&0\\end{bmatrix}^k\\begin{bmatrix}1\\\\0\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <><Tex>{"\\lambda^2 - \\lambda - 1 = 0 \\Rightarrow \\varphi = \\tfrac{1+\\sqrt5}{2},\\; \\psi = \\tfrac{1-\\sqrt5}{2}"}</Tex>.</>,
            <>Chéo hóa cho <Tex>{"F_k = \\dfrac{\\varphi^k - \\psi^k}{\\sqrt5}"}</Tex>.</>,
          ],
          result: <>Vì <Tex>{"|\\psi| < 1"}</Tex>, <Tex>{"F_{k+1}/F_k \\to \\varphi \\approx 1.618"}</Tex> — trị riêng lớn nhất quyết định tốc độ tăng.</>,
        },
      ],
    },
  ],
  lab: <EigenLab />,
  experiments: [
    <>Chọn <strong>Đối xứng [[2,1],[1,2]]</strong>, kéo góc tới 45°: Ax thẳng hàng với x và dài gấp 3 — λ = 3. Tiếp tục tới 135° để gặp λ = 1.</>,
    <>Chọn <strong>Quay 90°</strong>: quay x suốt 360° mà Ax không bao giờ cùng phương — trị riêng phức.</>,
    <>Chọn <strong>Trượt</strong>: chỉ có một đường xanh lá — chỉ một hướng riêng, không chéo hóa được.</>,
    <>Sang chế độ <strong>Markov</strong>, đổi xác suất rồi bấm +10: dù bắt đầu 100% ở Hà Nội, phân phối luôn hội tụ về cùng một trạng thái dừng.</>,
  ],
  mlApplications: [
    {
      domain: "Tìm kiếm Web",
      title: "Google PageRank",
      formulaTex: "\\mathbf{G}\\boldsymbol{\\pi} = 1\\cdot\\boldsymbol{\\pi}",
      description: "Điểm xếp hạng của mọi trang web là vector riêng ứng với trị riêng 1 của ma trận liên kết khổng lồ, tìm bằng phép lặp lũy thừa giống hệt Lab Markov.",
    },
    {
      domain: "Mạng hồi quy (RNN)",
      title: "Bùng nổ / triệt tiêu đạo hàm",
      formulaTex: "\\|\\mathbf{W}^k\\mathbf{h}\\| \\sim |\\lambda_{\\max}|^k",
      description: "Lan truyền ngược qua k bước nhân ma trận W lặp lại: |λ| > 1 làm đạo hàm nổ tung, |λ| < 1 làm nó tắt dần — lý do LSTM/GRU ra đời.",
    },
    {
      domain: "Học trên đồ thị",
      title: "Spectral Clustering & GNN",
      formulaTex: "\\mathbf{L} = \\mathbf{D} - \\mathbf{A}_{\\text{adj}}",
      description: "Các vector riêng ứng với trị riêng nhỏ nhất của ma trận Laplacian đồ thị tách mạng xã hội thành các cộng đồng.",
    },
  ],
  exercises: [
    {
      title: "Kiểm tra cặp trị riêng – vector riêng",
      level: "Cơ bản",
      question: <>Với <Tex>{"\\mathbf{A} = \\begin{bmatrix}4 & 1\\\\ 2 & 3\\end{bmatrix}"}</Tex>, kiểm tra <Tex>{"\\mathbf{v} = (1, -2)"}</Tex> có phải vector riêng không.</>,
      hint: <>Tính <Tex>{"\\mathbf{A}\\mathbf{v}"}</Tex> và so với bội của <Tex>{"\\mathbf{v}"}</Tex>.</>,
      steps: [
        <><Tex>{"\\mathbf{A}\\mathbf{v} = (4 - 2,\\; 2 - 6) = (2, -4) = 2(1,-2)"}</Tex>.</>,
      ],
      answer: <>Có, với <Tex>{"\\lambda = 2"}</Tex>.</>,
    },
    {
      title: "Chéo hóa ma trận 2×2",
      level: "Vận dụng",
      question: <>Chéo hóa <Tex>{"\\mathbf{A} = \\begin{bmatrix}5 & -2\\\\ 1 & 2\\end{bmatrix}"}</Tex>.</>,
      hint: <><Tex>{"\\operatorname{tr} = 7,\\; \\det = 12"}</Tex>.</>,
      steps: [
        <><Tex>{"\\lambda^2 - 7\\lambda + 12 = 0 \\Rightarrow \\lambda = 4, 3"}</Tex>.</>,
        <><Tex>{"\\lambda=4"}</Tex>: <Tex>{"x - 2y = 0 \\Rightarrow (2,1)"}</Tex>. <Tex>{"\\lambda=3"}</Tex>: <Tex>{"2x - 2y = 0 \\Rightarrow (1,1)"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\mathbf{P} = \\begin{bmatrix}2&1\\\\1&1\\end{bmatrix},\\; \\mathbf{D} = \\operatorname{diag}(4, 3)"}</Tex>.</>,
    },
    {
      title: "Vì sao ma trận trượt không chéo hóa được?",
      level: "Nâng cao",
      question: <>Chứng minh <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 1\\\\ 0 & 1\\end{bmatrix}"}</Tex> không chéo hóa được.</>,
      hint: <>Nếu chéo hóa được thì <Tex>{"\\mathbf{D} = \\mathbf{I}"}</Tex>.</>,
      steps: [
        <>Trị riêng duy nhất <Tex>{"\\lambda = 1"}</Tex> (bội 2).</>,
        <><Tex>{"\\mathbf{A} - \\mathbf{I} = \\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}"}</Tex> có hạng 1 nên không gian riêng chỉ 1 chiều.</>,
        <>Nếu chéo hóa được thì <Tex>{"\\mathbf{A} = \\mathbf{P}\\mathbf{I}\\mathbf{P}^{-1} = \\mathbf{I}"}</Tex> — mâu thuẫn.</>,
      ],
      answer: <>Thiếu vector riêng độc lập (bội hình học 1 &lt; bội đại số 2).</>,
    },
    {
      title: "Trạng thái dừng của chuỗi Markov khách hàng",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{M}\\boldsymbol{\\pi} = \\boldsymbol{\\pi}",
      question: <>Mỗi tháng 90% khách của hãng A ở lại, 10% sang B; 30% khách của B quay về A. Tìm thị phần dài hạn.</>,
      hint: <>Giải <Tex>{"(\\mathbf{M} - \\mathbf{I})\\boldsymbol{\\pi} = \\mathbf{0}"}</Tex> với <Tex>{"\\pi_A + \\pi_B = 1"}</Tex>.</>,
      steps: [
        <><Tex>{"\\mathbf{M} = \\begin{bmatrix}0.9 & 0.3\\\\ 0.1 & 0.7\\end{bmatrix}"}</Tex>.</>,
        <>Phương trình <Tex>{"-0.1\\pi_A + 0.3\\pi_B = 0 \\Rightarrow \\pi_A = 3\\pi_B"}</Tex>.</>,
        <>Chuẩn hóa: <Tex>{"\\pi_A = 0.75,\\; \\pi_B = 0.25"}</Tex>.</>,
      ],
      answer: <>Dài hạn A giữ 75% thị phần, bất kể điểm xuất phát (thử ngay với thanh trượt trong Lab).</>,
    },
  ],
  takeaways: [
    <>Vector riêng là hướng bất biến: <Tex>{"\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}"}</Tex>; tìm λ từ <Tex>{"\\det(\\mathbf{A} - \\lambda\\mathbf{I}) = 0"}</Tex>.</>,
    <>Chéo hóa được ⇔ có n vector riêng độc lập; khi đó <Tex>{"\\mathbf{A}^k = \\mathbf{P}\\mathbf{D}^k\\mathbf{P}^{-1}"}</Tex>.</>,
    <>Trị riêng có môđun lớn nhất quyết định hành vi dài hạn của <Tex>{"\\mathbf{A}^k\\mathbf{x}_0"}</Tex>.</>,
  ],
};

export default function Topic08Eigen() {
  return <CompleteTopic data={data} />;
}
