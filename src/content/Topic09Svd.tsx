"use client";

import { useEffect, useMemo, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented, Slider } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { classifySymmetric2x2, fmtNum, mat2Vec, svd2x2, type Mat2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  q: { label: "Dạng toàn phương xᵀAx", desc: "Một “mặt cong” bậc hai; dấu của nó với mọi x ≠ 0 quyết định A xác định dương hay không.", live: "kind", color: ACCENT },
  lam: { label: "Trị riêng của A đối xứng", desc: "Luôn là số thực; cả hai dương ⇔ xác định dương (mặt bát úp ngửa).", live: "lams", color: CORAL },
  U: { label: "U — xoay ở đầu ra", desc: "Các cột u₁, u₂ là trục chính của elip ảnh.", color: ACCENT },
  S: { label: "Σ — co giãn", desc: "σ₁ ≥ σ₂ ≥ 0 là độ dài bán trục lớn và bán trục nhỏ của elip.", live: "sig", color: GREEN },
  V: { label: "Vᵀ — xoay ở đầu vào", desc: "Các cột v₁, v₂ là những hướng vuông góc vẫn vuông góc sau khi nhân A.", color: PURPLE },
  Ak: { label: "Xấp xỉ hạng 1: σ₁u₁v₁ᵀ", desc: "Ma trận hạng 1 gần A nhất theo chuẩn Frobenius (Eckart–Young).", live: "energy", color: CORAL },
};

function SvdQuadLab() {
  const store = useLiveStore();
  const [mode, setMode] = useState<"svd" | "quad">("svd");
  const [A, setA] = useState<Mat2>([[1.6, 0.8], [0.3, 1.0]]);
  const [qa, setQa] = useState(2);
  const [qb, setQb] = useState(0.8);
  const [qc, setQc] = useState(1);

  const svd = useMemo(() => svd2x2(A), [A]);
  const cls = useMemo(() => classifySymmetric2x2(qa, qb, qc), [qa, qb, qc]);

  useEffect(() => {
    store.setValues({
      sig: `${fmtNum(svd.sigma[0])}, ${fmtNum(svd.sigma[1])}`,
      energy: `${fmtNum(svd.energyRatio1 * 100, 1)}% năng lượng`,
      kind: cls.kind,
      lams: `${fmtNum(cls.eigenvalues[0])}, ${fmtNum(cls.eigenvalues[1])}`,
    });
  }, [store, svd, cls]);

  const VB = 380;
  const O = 190;
  const K = 60;
  const sx = (v: number) => O + v * K;
  const sy = (v: number) => O - v * K;
  const setEntry = (r: 0 | 1, c: 0 | 1, v: number) => {
    const m: Mat2 = [[...A[0]], [...A[1]]] as Mat2;
    m[r][c] = v;
    setA(m);
  };

  // Quadratic form heat-map grid
  const cells = useMemo(() => {
    const out: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 24; j++) {
        const x = -2.4 + (i + 0.5) * 0.2;
        const y = -2.4 + (j + 0.5) * 0.2;
        out.push({ x, y, v: qa * x * x + 2 * qb * x * y + qc * y * y });
      }
    return out;
  }, [qa, qb, qc]);
  const maxAbs = Math.max(...cells.map((c) => Math.abs(c.v)), 1e-6);

  return (
    <LabShell
      code="LAB 09"
      title={mode === "svd" ? "SVD: vòng tròn đơn vị → elip qua Vᵀ, Σ, U" : "Dạng toàn phương & Ma trận xác định dương"}
      badge={
        mode === "svd" ? (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
            σ₁ = {fmtNum(svd.sigma[0])} · σ₂ = {fmtNum(svd.sigma[1])}
          </span>
        ) : (
          <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">{cls.kind}</span>
        )
      }
      hint={mode === "svd" ? "Vector tím v₁, v₂ vuông góc → sau khi nhân A thành σ₁u₁, σ₂u₂ vẫn vuông góc" : "Màu xanh: xᵀAx > 0 · Màu cam: xᵀAx < 0"}
      toolbar={
        mode === "svd" ? (
          <>
            <LabButton onClick={() => setA([[3, 0], [0, 1]])}>Chéo</LabButton>
            <LabButton onClick={() => setA([[1, 1], [0, 1]])}>Trượt</LabButton>
            <LabButton onClick={() => setA([[1, 2], [0.5, 1]])}>Gần suy biến</LabButton>
          </>
        ) : (
          <>
            <LabButton onClick={() => { setQa(2); setQb(0.8); setQc(1); }}>Bát (PD)</LabButton>
            <LabButton onClick={() => { setQa(1); setQb(1); setQc(1); }}>Máng (PSD)</LabButton>
            <LabButton onClick={() => { setQa(1); setQb(0); setQc(-1); }}>Yên ngựa</LabButton>
          </>
        )
      }
      controls={
        <>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "svd", label: "Hình học SVD" },
              { value: "quad", label: "xᵀAx (PD?)" },
            ]}
          />
          {mode === "svd" ? (
            <>
              <Slider label="a₁₁" value={A[0][0]} min={-2} max={2} onChange={(v) => setEntry(0, 0, v)} />
              <Slider label="a₁₂" value={A[0][1]} min={-2} max={2} onChange={(v) => setEntry(0, 1, v)} />
              <Slider label="a₂₁" value={A[1][0]} min={-2} max={2} onChange={(v) => setEntry(1, 0, v)} />
              <Slider label="a₂₂" value={A[1][1]} min={-2} max={2} onChange={(v) => setEntry(1, 1, v)} />
            </>
          ) : (
            <>
              <Slider label="a" tex="a" value={qa} min={-2} max={3} onChange={setQa} />
              <Slider label="b (lệch chéo)" tex="b" value={qb} min={-2} max={2} onChange={setQb} />
              <Slider label="c" tex="c" value={qc} min={-2} max={3} onChange={setQc} />
              <p className="px-2 text-xs text-muted">
                <Tex>{"f(\\mathbf{x}) = ax^2 + 2bxy + cy^2"}</Tex> với <Tex>{"\\mathbf{A} = \\begin{bmatrix}a&b\\\\b&c\\end{bmatrix}"}</Tex>
              </p>
            </>
          )}
        </>
      }
      stats={
        mode === "svd"
          ? [
              { label: "Giá trị kỳ dị σ₁, σ₂", value: `${fmtNum(svd.sigma[0])}, ${fmtNum(svd.sigma[1])}`, tok: "S", color: GREEN },
              { label: "|det A| = σ₁σ₂", value: fmtNum(svd.sigma[0] * svd.sigma[1]) },
              { label: "Hạng 1 giữ lại", value: `${fmtNum(svd.energyRatio1 * 100, 1)}%`, tok: "Ak", color: CORAL },
              { label: "Số điều kiện σ₁/σ₂", value: svd.sigma[1] > 1e-9 ? fmtNum(svd.sigma[0] / svd.sigma[1], 2) : "∞" },
            ]
          : [
              { label: "Trị riêng λ₁, λ₂", value: `${fmtNum(cls.eigenvalues[0])}, ${fmtNum(cls.eigenvalues[1])}`, tok: "lam", color: CORAL },
              { label: "det = ac − b²", value: fmtNum(cls.det, 2) },
              { label: "Phân loại", value: cls.kind, tok: "q", color: ACCENT },
            ]
      }
    >
      {mode === "svd" ? (
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
          {Array.from({ length: 7 }, (_, i) => i - 3).map((g) => (
            <g key={g}>
              <line x1={sx(g)} y1={10} x2={sx(g)} y2={VB - 10} stroke="var(--line)" strokeWidth={g === 0 ? 1.3 : 0.6} />
              <line x1={10} y1={sy(g)} x2={VB - 10} y2={sy(g)} stroke="var(--line)" strokeWidth={g === 0 ? 1.3 : 0.6} />
            </g>
          ))}
          <circle cx={O} cy={O} r={K} fill="none" stroke="var(--muted)" strokeDasharray="3 3" strokeOpacity={0.6} />
          <polygon
            points={Array.from({ length: 72 }, (_, i) => {
              const t = (i / 72) * Math.PI * 2;
              const p = mat2Vec(A, [Math.cos(t), Math.sin(t)]);
              return `${sx(p[0]).toFixed(2)},${sy(p[1]).toFixed(2)}`;
            }).join(" ")}
            fill="var(--accent)"
            fillOpacity={0.1}
            stroke="var(--accent)"
            strokeWidth={1.6}
          />
          {[0, 1].map((i) => {
            const v: [number, number] = [svd.V[0][i], svd.V[1][i]];
            const u: [number, number] = [svd.U[0][i] * svd.sigma[i], svd.U[1][i] * svd.sigma[i]];
            return (
              <g key={i}>
                <line x1={O} y1={O} x2={sx(v[0])} y2={sy(v[1])} stroke="var(--purple)" strokeWidth={2.2} strokeDasharray="4 3" />
                <text x={sx(v[0]) + 5} y={sy(v[1]) - 4} className="fill-purple font-mono text-[10.5px]">v{i + 1}</text>
                <line x1={O} y1={O} x2={sx(u[0])} y2={sy(u[1])} stroke={i === 0 ? "var(--green)" : "var(--coral)"} strokeWidth={3} />
                <circle cx={sx(u[0])} cy={sy(u[1])} r={4.5} fill={i === 0 ? "var(--green)" : "var(--coral)"} />
                <text x={sx(u[0]) + 6} y={sy(u[1]) + 12} className={`${i === 0 ? "fill-green" : "fill-coral"} font-mono text-[10.5px] font-semibold`}>
                  σ{i + 1}u{i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      ) : (
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
          {cells.map((c, i) => {
            const t = c.v / maxAbs;
            return (
              <rect
                key={i}
                x={O + (c.x - 0.1) * 72}
                y={O - (c.y + 0.1) * 72}
                width={14.6}
                height={14.6}
                fill={t >= 0 ? "var(--green)" : "var(--coral)"}
                fillOpacity={Math.min(0.85, Math.abs(t) * 0.85 + 0.03)}
              />
            );
          })}
          <line x1={10} y1={O} x2={VB - 10} y2={O} stroke="var(--ink)" strokeOpacity={0.3} />
          <line x1={O} y1={10} x2={O} y2={VB - 10} stroke="var(--ink)" strokeOpacity={0.3} />
          <circle cx={O} cy={O} r={5} fill="var(--ink)" />
        </svg>
      )}
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "svd-toan-phuong-pca",
  intuition: (
    <>
      <P>
        Ma trận đối xứng là “công dân hạng nhất” của khoa học dữ liệu: ma trận hiệp phương sai, ma trận Hessian, ma trận
        kernel đều đối xứng. <strong>Định lý phổ</strong> nói rằng chúng luôn chéo hóa được bằng một phép xoay:{" "}
        <Tex>{"\\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^T"}</Tex>.
      </P>
      <P>
        Với ma trận bất kỳ (kể cả chữ nhật), <strong>SVD</strong> tổng quát hóa ý tưởng đó:{" "}
        <Tex>{"\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^T"}</Tex> — xoay, co giãn theo trục, rồi xoay lần
        nữa. Mọi vòng tròn đều thành elip, và các bán trục của elip kể toàn bộ câu chuyện của ma trận.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Định lý phổ cho ma trận đối xứng",
      tex: "\\mathbf{A} = \\mathbf{A}^T \\implies \\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^T,\\; \\mathbf{Q}^T\\mathbf{Q} = \\mathbf{I}",
      body: "Trị riêng luôn thực, và vector riêng của các trị riêng khác nhau luôn vuông góc — có thể chọn cơ sở riêng trực chuẩn.",
    },
    {
      title: "Ma trận xác định dương (PD)",
      tex: "\\mathbf{x}^T\\mathbf{A}\\mathbf{x} > 0\\;\\forall\\mathbf{x}\\ne\\mathbf{0} \\iff \\lambda_i > 0",
      body: "Kiểm tra 2×2 nhanh: a > 0 và det = ac − b² > 0 (tiêu chuẩn Sylvester). PD ⇔ hàm bậc hai là một cái bát có đáy duy nhất.",
    },
    {
      title: "Liên hệ SVD với trị riêng",
      tex: "\\mathbf{A}^T\\mathbf{A} = \\mathbf{V}\\boldsymbol{\\Sigma}^2\\mathbf{V}^T, \\quad \\sigma_i = \\sqrt{\\lambda_i(\\mathbf{A}^T\\mathbf{A})}",
      body: "V là vector riêng của AᵀA, U là vector riêng của AAᵀ; giá trị kỳ dị là căn bậc hai trị riêng chung.",
    },
    {
      title: "PCA = SVD của dữ liệu đã trừ trung bình",
      tex: "\\tilde{\\mathbf{X}} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^T \\implies \\text{PC} = \\text{cột của }\\mathbf{V},\\; \\text{phương sai} = \\sigma_i^2/(N-1)",
      body: "Thành phần chính thứ nhất là hướng dữ liệu trải rộng nhất — đúng là bán trục lớn của elip dữ liệu.",
    },
  ],
  formulas: [
    {
      title: "Dạng toàn phương & Tiêu chuẩn xác định dương",
      caption: "Chuyển Lab sang chế độ xᵀAx và kéo b để thấy bát biến thành yên ngựa",
      tex: "\\tok{q}{\\mathbf{x}^T\\mathbf{A}\\mathbf{x}} = \\sum_i \\tok{lam}{\\lambda_i}\\,(\\mathbf{q}_i^T\\mathbf{x})^2",
      tokens,
      why: [
        {
          question: <>Tại sao dấu của trị riêng quyết định dấu của xᵀAx?</>,
          answer: (
            <>
              Đổi sang hệ trục riêng <Tex>{"\\mathbf{y} = \\mathbf{Q}^T\\mathbf{x}"}</Tex>:{" "}
              <Tex>{"\\mathbf{x}^T\\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^T\\mathbf{x} = \\lambda_1y_1^2 + \\lambda_2y_2^2"}</Tex>. Các
              <Tex>{"y_i^2 \\ge 0"}</Tex> nên tổng dương với mọi <Tex>{"\\mathbf{y}\\ne\\mathbf{0}"}</Tex> khi và chỉ khi mọi{" "}
              <Tex>{"\\lambda_i > 0"}</Tex>. Hạng tử chéo <Tex>{"2bxy"}</Tex> chỉ là ảo giác do hệ trục bị nghiêng.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Sylvester",
          title: "A = [[2,1],[1,2]] có xác định dương?",
          scenario: <><Tex>{"f = 2x^2 + 2xy + 2y^2"}</Tex>.</>,
          steps: [
            <>Định thức con chính thứ nhất: <Tex>{"2 > 0"}</Tex>.</>,
            <>Định thức toàn phần: <Tex>{"4 - 1 = 3 > 0"}</Tex>. Trị riêng 3 và 1 đều dương.</>,
          ],
          result: <>Xác định dương — hàm có cực tiểu toàn cục duy nhất tại gốc.</>,
        },
        {
          tag: "Yên ngựa",
          title: "f = x² + 4xy + y²",
          scenario: <><Tex>{"\\mathbf{A} = \\begin{bmatrix}1&2\\\\2&1\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <><Tex>{"\\det = 1 - 4 = -3 < 0"}</Tex> ⇒ hai trị riêng trái dấu (3 và −1).</>,
            <>Theo hướng <Tex>{"(1,-1)"}</Tex>: <Tex>{"f = 1 - 4 + 1 = -2 < 0"}</Tex>.</>,
          ],
          result: <>Không xác định: gốc là điểm yên ngựa, không phải cực tiểu.</>,
        },
      ],
    },
    {
      title: "Phân rã giá trị kỳ dị (SVD) & Xấp xỉ hạng thấp",
      caption: "Trong Lab, vector tím vᵢ biến thành σᵢuᵢ — bán trục của elip",
      tex: "\\mathbf{A} = \\tok{U}{\\mathbf{U}}\\tok{S}{\\boldsymbol{\\Sigma}}\\tok{V}{\\mathbf{V}^T} = \\sum_{i=1}^{r}\\sigma_i\\mathbf{u}_i\\mathbf{v}_i^T, \\qquad \\tok{Ak}{\\mathbf{A}_1 = \\sigma_1\\mathbf{u}_1\\mathbf{v}_1^T}",
      tokens,
      why: [
        {
          question: <>Tại sao mọi ma trận đều có SVD, trong khi không phải ma trận nào cũng chéo hóa được?</>,
          answer: (
            <>
              <Tex>{"\\mathbf{A}^T\\mathbf{A}"}</Tex> luôn đối xứng nửa xác định dương, nên theo định lý phổ luôn có cơ sở riêng
              trực chuẩn <Tex>{"\\mathbf{V}"}</Tex> với trị riêng <Tex>{"\\sigma_i^2 \\ge 0"}</Tex>. Đặt{" "}
              <Tex>{"\\mathbf{u}_i = \\mathbf{A}\\mathbf{v}_i/\\sigma_i"}</Tex> thì các <Tex>{"\\mathbf{u}_i"}</Tex> tự động trực
              chuẩn. SVD dùng <em>hai</em> phép xoay khác nhau ở đầu vào và đầu ra, nên không cần A vuông hay đối xứng.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "SVD ma trận chéo",
          title: "A = [[3,0],[0,−2]]",
          scenario: <>Tìm SVD.</>,
          steps: [
            <>Giá trị kỳ dị là trị tuyệt đối: <Tex>{"\\sigma_1 = 3,\\; \\sigma_2 = 2"}</Tex>.</>,
            <>Dấu âm được “đẩy” vào U: <Tex>{"\\mathbf{U} = \\operatorname{diag}(1, -1),\\; \\mathbf{V} = \\mathbf{I}"}</Tex>.</>,
          ],
          result: <><Tex>{"\\boldsymbol{\\Sigma}"}</Tex> luôn không âm — dấu và xoay thuộc về U, V.</>,
        },
        {
          tag: "Nén ảnh",
          title: "Tiết kiệm bộ nhớ khi giữ k giá trị kỳ dị",
          scenario: <>Ảnh xám 1000×1000 giữ <Tex>{"k = 50"}</Tex> thành phần.</>,
          steps: [
            <>Lưu <Tex>{"k(m + n + 1) = 50 \\times 2001 = 100{,}050"}</Tex> số.</>,
            <>So với ảnh gốc <Tex>{"10^6"}</Tex> số: còn khoảng <Tex>{"10\\%"}</Tex>.</>,
          ],
          result: <>Sai số là <Tex>{"\\sqrt{\\sum_{i>k}\\sigma_i^2}"}</Tex> — nhỏ nếu phổ σ giảm nhanh (ảnh tự nhiên thường như vậy).</>,
        },
      ],
    },
  ],
  lab: <SvdQuadLab />,
  experiments: [
    <>Ở chế độ SVD bấm <strong>Trượt</strong>: dù A không chéo hóa được, vòng tròn vẫn thành elip với hai bán trục vuông góc σ₁u₁, σ₂u₂.</>,
    <>Bấm <strong>Gần suy biến</strong>: σ₂ tiến về 0, elip dẹt thành đoạn thẳng, số điều kiện vọt lên — hệ Ax = b trở nên nhạy nhiễu.</>,
    <>Sang chế độ <strong>xᵀAx</strong>, kéo b từ 0 lên 1.6 khi a = 2, c = 1: theo dõi vùng cam xuất hiện đúng lúc ac − b² đổi dấu.</>,
    <>Rê chuột lên <Tex>{"\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^T"}</Tex> để xem phần trăm năng lượng mà xấp xỉ hạng 1 giữ lại.</>,
  ],
  mlApplications: [
    {
      domain: "Giảm chiều dữ liệu",
      title: "PCA trên dữ liệu ảnh / gen / tài chính",
      formulaTex: "\\mathbf{z} = \\mathbf{V}_k^T(\\mathbf{x} - \\boldsymbol{\\mu})",
      description: "Chiếu dữ liệu 1000 chiều xuống vài thành phần chính giữ 95% phương sai, để trực quan hóa và tăng tốc mô hình.",
    },
    {
      domain: "Tối ưu hóa",
      title: "Hessian xác định dương ⇒ cực tiểu lồi",
      formulaTex: "\\nabla^2 J(\\mathbf{w}) \\succ 0",
      description: "Hàm mất mát bình phương có Hessian XᵀX nửa xác định dương nên lồi; Newton, Adam và phân tích hội tụ đều dựa vào phổ của Hessian.",
    },
    {
      domain: "Hệ gợi ý & NLP",
      title: "Matrix Factorization & Latent Semantic Analysis",
      formulaTex: "\\mathbf{R} \\approx \\mathbf{U}_k\\boldsymbol{\\Sigma}_k\\mathbf{V}_k^T",
      description: "Ma trận người dùng × phim hoặc từ × tài liệu được xấp xỉ hạng thấp để lộ ra các “sở thích ẩn” và “chủ đề ẩn”.",
    },
  ],
  exercises: [
    {
      title: "Kiểm tra xác định dương bằng Sylvester",
      level: "Cơ bản",
      question: <>Với giá trị nào của <Tex>{"k"}</Tex> thì <Tex>{"\\mathbf{A} = \\begin{bmatrix}4 & k\\\\ k & 1\\end{bmatrix}"}</Tex> xác định dương?</>,
      hint: <>Cần <Tex>{"4 > 0"}</Tex> và <Tex>{"\\det > 0"}</Tex>.</>,
      steps: [<><Tex>{"\\det = 4 - k^2 > 0 \\iff |k| < 2"}</Tex>.</>],
      answer: <><Tex>{"-2 < k < 2"}</Tex>.</>,
    },
    {
      title: "Tìm giá trị kỳ dị qua AᵀA",
      level: "Vận dụng",
      question: <>Tìm <Tex>{"\\sigma_1, \\sigma_2"}</Tex> của <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 1\\\\ 0 & 1\\end{bmatrix}"}</Tex>.</>,
      hint: <>Tính trị riêng của <Tex>{"\\mathbf{A}^T\\mathbf{A}"}</Tex>.</>,
      steps: [
        <><Tex>{"\\mathbf{A}^T\\mathbf{A} = \\begin{bmatrix}1&1\\\\1&2\\end{bmatrix}"}</Tex>, <Tex>{"\\lambda^2 - 3\\lambda + 1 = 0"}</Tex>.</>,
        <><Tex>{"\\lambda = \\tfrac{3\\pm\\sqrt5}{2} \\Rightarrow \\sigma = \\tfrac{1\\pm\\sqrt5}{2}"}</Tex> (lấy trị tuyệt đối).</>,
      ],
      answer: <><Tex>{"\\sigma_1 = \\varphi \\approx 1.618,\\; \\sigma_2 = 1/\\varphi \\approx 0.618"}</Tex>; tích bằng <Tex>{"|\\det\\mathbf{A}| = 1"}</Tex>.</>,
    },
    {
      title: "Chứng minh AᵀA luôn nửa xác định dương",
      level: "Nâng cao",
      question: <>Với mọi <Tex>{"\\mathbf{A}\\in\\mathbb{R}^{m\\times n}"}</Tex>, chứng minh <Tex>{"\\mathbf{A}^T\\mathbf{A} \\succeq 0"}</Tex>, và xác định dương khi các cột độc lập.</>,
      hint: <>Xét <Tex>{"\\mathbf{x}^T\\mathbf{A}^T\\mathbf{A}\\mathbf{x}"}</Tex>.</>,
      steps: [
        <><Tex>{"\\mathbf{x}^T\\mathbf{A}^T\\mathbf{A}\\mathbf{x} = \\|\\mathbf{A}\\mathbf{x}\\|_2^2 \\ge 0"}</Tex>.</>,
        <>Bằng 0 khi và chỉ khi <Tex>{"\\mathbf{A}\\mathbf{x} = \\mathbf{0}"}</Tex>; nếu cột độc lập thì chỉ có <Tex>{"\\mathbf{x} = \\mathbf{0}"}</Tex>.</>,
      ],
      answer: <>Đây là lý do ma trận hiệp phương sai và <Tex>{"\\mathbf{X}^T\\mathbf{X}"}</Tex> trong hồi quy luôn có trị riêng không âm.</>,
    },
    {
      title: "Chọn số thành phần chính cho PCA",
      level: "Ứng dụng ML",
      formulaTex: "\\frac{\\sum_{i\\le k}\\sigma_i^2}{\\sum_i\\sigma_i^2} \\ge 0.95",
      question: <>Dữ liệu có giá trị kỳ dị <Tex>{"\\sigma = (10, 6, 3, 1, 0.5)"}</Tex>. Cần giữ bao nhiêu thành phần để giữ ít nhất 95% phương sai?</>,
      hint: <>Phương sai tỉ lệ với <Tex>{"\\sigma_i^2"}</Tex>.</>,
      steps: [
        <><Tex>{"\\sigma^2 = (100, 36, 9, 1, 0.25)"}</Tex>, tổng <Tex>{"146.25"}</Tex>.</>,
        <><Tex>{"k=2"}</Tex>: <Tex>{"136/146.25 \\approx 93.0\\%"}</Tex>. <Tex>{"k=3"}</Tex>: <Tex>{"145/146.25 \\approx 99.1\\%"}</Tex>.</>,
      ],
      answer: <>Giữ <strong>3</strong> thành phần chính.</>,
    },
  ],
  takeaways: [
    <>Ma trận đối xứng luôn chéo hóa trực giao: <Tex>{"\\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^T"}</Tex>.</>,
    <>Xác định dương ⇔ mọi trị riêng dương ⇔ <Tex>{"\\mathbf{x}^T\\mathbf{A}\\mathbf{x}"}</Tex> là cái bát có đáy duy nhất.</>,
    <>SVD tồn tại cho mọi ma trận; giữ k giá trị kỳ dị lớn nhất cho xấp xỉ hạng k tốt nhất — nền tảng của PCA và nén dữ liệu.</>,
  ],
};

export default function Topic09Svd() {
  return <CompleteTopic data={data} />;
}
