"use client";

import { useEffect, useMemo, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented, Slider } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { det2, fmtNum, inv2, traceGaussJordan, type Mat2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  ABij: {
    label: "Phần tử dòng i cột j của tích AB",
    desc: "Là tích vô hướng giữa toàn bộ dòng i của ma trận trái A và toàn bộ cột j của ma trận phải B.",
    color: ACCENT,
  },
  inner: {
    label: "Số chiều khớp ở giữa (n)",
    desc: "Số cột của A bắt buộc bằng số dòng của B thì phép nhân AB mới tồn tại.",
    color: PURPLE,
  },
  det: {
    label: "Định thức det(A) = ad − bc",
    desc: "Hệ số phóng đại diện tích có hướng: âm nghĩa là không gian bị lật mặt gương, bằng 0 nghĩa là bị ép bẹp mất chiều.",
    live: "det",
    color: GREEN,
  },
  inv: {
    label: "Ma trận nghịch đảo A⁻¹",
    desc: "Phép biến đổi hoàn tác: A⁻¹(Ax) = x. Chỉ tồn tại khi và chỉ khi det(A) ≠ 0.",
    live: "invStatus",
    color: ACCENT,
  },
  adj: {
    label: "Ma trận phụ hợp adj(A)",
    desc: "Chuyển vị của ma trận phần bù đại số; với cỡ 2×2 là đổi chỗ đường chéo chính (d, a) và đổi dấu đường chéo phụ (−b, −c).",
    color: PURPLE,
  },
  cramer: {
    label: "Định thức thay cột det(Aᵢ(b))",
    desc: "Thay cột thứ i của A bằng vector vế phải b — tỷ số diện tích cho ra trực tiếp tọa độ xᵢ!",
    color: CORAL,
  },
};

function MatrixDetAndInverseLab() {
  const store = useLiveStore();
  const [mode, setMode] = useState<"det" | "gaussInv">("det");
  const [a, setA] = useState(2);
  const [b, setB] = useState(0.5);
  const [c, setC] = useState(0.5);
  const [d, setD] = useState(1.5);
  const [stepIdx, setStepIdx] = useState(0);

  const A: Mat2 = useMemo(
    () => [
      [a, b],
      [c, d],
    ],
    [a, b, c, d],
  );
  const det = det2(A);
  const inv = inv2(A, 1e-4);

  const augTrace = useMemo(
    () =>
      traceGaussJordan(
        [
          [a, b, 1, 0],
          [c, d, 0, 1],
        ],
        false,
      ),
    [a, b, c, d],
  );
  const curStep = augTrace.steps[Math.min(stepIdx, augTrace.steps.length - 1)];

  useEffect(() => {
    store.setValues({
      det: fmtNum(det, 2),
      invStatus: inv ? `[[${fmtNum(inv[0][0])}, ${fmtNum(inv[0][1])}], [${fmtNum(inv[1][0])}, ${fmtNum(inv[1][1])}]]` : "Không khả nghịch",
    });
  }, [store, det, inv]);

  const VB = 360;
  const O = 180;
  const K = 52;
  const sx = (x: number) => O + x * K;
  const sy = (y: number) => O - y * K;

  const p00 = [sx(0), sy(0)];
  const p10 = [sx(a), sy(c)];
  const p11 = [sx(a + b), sy(c + d)];
  const p01 = [sx(b), sy(d)];

  return (
    <LabShell
      code="LAB 02"
      title="Định thức Diện tích có hướng & Khử [A | I] → [I | A⁻¹]"
      badge={
        Math.abs(det) < 1e-4 ? (
          <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral">
            Suy biến (det = 0)
          </span>
        ) : det < 0 ? (
          <span className="rounded-full bg-purple/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple">
            Đảo hướng (det &lt; 0)
          </span>
        ) : (
          <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">
            Khả nghịch (det &gt; 0)
          </span>
        )
      }
      hint={mode === "det" ? "Diện tích hình bình hành bằng |det(A)| · Đổi dấu khi cột xanh vượt qua cột cam" : "Khử vế trái thành ma trận đơn vị I thì vế phải tự khắc biến thành A⁻¹"}
      toolbar={
        <>
          <LabButton onClick={() => { setA(4); setB(1); setC(3); setD(1); setStepIdx(0); }}>Slide [[4,1],[3,1]]</LabButton>
          <LabButton onClick={() => { setA(0); setB(1); setC(1); setD(0); setStepIdx(0); }}>Lật gương (det=−1)</LabButton>
          <LabButton onClick={() => { setA(2); setB(1); setC(2); setD(1); setStepIdx(0); }}>Ép bẹp (det=0)</LabButton>
        </>
      }
      controls={
        <>
          <Segmented
            value={mode}
            onChange={(m) => {
              setMode(m);
              setStepIdx(0);
            }}
            options={[
              { value: "det", label: "Hình học det(A)" },
              { value: "gaussInv", label: "Khử [A | I]" },
            ]}
          />
          <Slider label="a₁₁" tex="a" value={a} min={-2.5} max={4} step={0.25} onChange={(v) => { setA(v); setStepIdx(0); }} />
          <Slider label="a₁₂" tex="b" value={b} min={-2.5} max={2.5} step={0.25} onChange={(v) => { setB(v); setStepIdx(0); }} />
          <Slider label="a₂₁" tex="c" value={c} min={-2.5} max={3} step={0.25} onChange={(v) => { setC(v); setStepIdx(0); }} />
          <Slider label="a₂₂" tex="d" value={d} min={-2.5} max={2.5} step={0.25} onChange={(v) => { setD(v); setStepIdx(0); }} />
        </>
      }
      stats={[
        { label: "det(A) = ad − bc", value: fmtNum(det, 2), tok: "det", color: det < 0 ? PURPLE : GREEN },
        { label: "Diện tích |det(A)|", value: `${fmtNum(Math.abs(det), 2)} đvdt`, color: ACCENT },
        {
          label: "Nghịch đảo A⁻¹",
          value: inv ? `[${fmtNum(inv[0][0])}, ${fmtNum(inv[0][1])}; ${fmtNum(inv[1][0])}, ${fmtNum(inv[1][1])}]` : "Không tồn tại",
          tok: "inv",
          color: inv ? ACCENT : CORAL,
        },
      ]}
    >
      {mode === "det" ? (
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
          <defs>
            <marker id="m2-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
            </marker>
            <marker id="m2-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--coral)" />
            </marker>
          </defs>

          {Array.from({ length: 7 }, (_, i) => i - 3).map((k) => (
            <g key={k}>
              <line x1={sx(k)} y1={16} x2={sx(k)} y2={VB - 16} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
              <line x1={16} y1={sy(k)} x2={VB - 16} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
            </g>
          ))}

          {/* Reference unit square */}
          <polygon
            points={`${sx(0)},${sy(0)} ${sx(1)},${sy(0)} ${sx(1)},${sy(1)} ${sx(0)},${sy(1)}`}
            fill="var(--muted)"
            fillOpacity={0.1}
            stroke="var(--muted)"
            strokeDasharray="3 3"
          />

          {/* Transformed parallelogram */}
          <polygon
            points={`${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}`}
            fill={det >= 0 ? "var(--green)" : "var(--purple)"}
            fillOpacity={0.18}
            stroke={det >= 0 ? "var(--green)" : "var(--purple)"}
            strokeWidth={1.6}
          />

          {/* Column vectors */}
          <line x1={p00[0]} y1={p00[1]} x2={p10[0]} y2={p10[1]} stroke="var(--accent)" strokeWidth={2.8} markerEnd="url(#m2-b)" />
          <line x1={p00[0]} y1={p00[1]} x2={p01[0]} y2={p01[1]} stroke="var(--coral)" strokeWidth={2.8} markerEnd="url(#m2-c)" />

          <text x={p10[0] + 6} y={p10[1] - 6} className="fill-accent font-mono text-[10.5px] font-semibold">
            cột₁ ({fmtNum(a)}, {fmtNum(c)})
          </text>
          <text x={p01[0] + 6} y={p01[1] - 6} className="fill-coral font-mono text-[10.5px] font-semibold">
            cột₂ ({fmtNum(b)}, {fmtNum(d)})
          </text>
        </svg>
      ) : (
        <div className="flex min-h-[340px] flex-col items-center justify-center p-6">
          <div className="mb-3 rounded-full border border-line bg-surface px-3.5 py-1 font-mono text-xs text-accent">
            {curStep.action}
          </div>
          <div className="bracket-matrix my-3">
            <div className="grid gap-2">
              {curStep.matrix.map((row, rIdx) => (
                <div key={`${stepIdx}-${rIdx}`} className="flex items-center gap-3 px-2 py-1 font-mono text-base">
                  {row.map((val, cIdx) => (
                    <span
                      key={cIdx}
                      className={`min-w-[46px] text-center tabular-nums ${
                        cIdx === 2 ? "border-l border-line pl-3 text-accent font-semibold" : cIdx > 2 ? "text-accent font-semibold" : ""
                      }`}
                    >
                      {fmtNum(val)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <LabButton
              variant="primary"
              onClick={() => setStepIdx((s) => Math.min(s + 1, augTrace.steps.length - 1))}
              disabled={stepIdx >= augTrace.steps.length - 1}
            >
              Bước tiếp →
            </LabButton>
            <LabButton onClick={() => setStepIdx(0)} disabled={stepIdx === 0}>
              ↺ Về đầu
            </LabButton>
          </div>
        </div>
      )}
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "ma-tran-dinh-thuc",
  intuition: (
    <>
      <P>
        Nếu vector là dữ liệu thì <strong>ma trận là một cỗ máy biến đổi</strong>. Phép nhân hai ma trận{" "}
        <Tex>{"\\mathbf{A}\\mathbf{B}"}</Tex> hoàn toàn không phải công thức ngẫu nhiên do các nhà toán học bịa ra — nó
        được thiết kế sao cho <strong>nhân hai ma trận tương đương với việc thực hiện liên tiếp hai phép biến đổi</strong>:{" "}
        <Tex>{"(\\mathbf{A}\\mathbf{B})\\mathbf{x} = \\mathbf{A}(\\mathbf{B}\\mathbf{x})"}</Tex>.
      </P>
      <P>
        Trong khi đó, <strong>định thức <Tex>{"\\det(\\mathbf{A})"}</Tex></strong> nén toàn bộ thông tin về mức phóng
        đại thể tích và sự đảo chiều không gian vào một con số duy nhất — cho ta biết ngay phép biến đổi có thể hoàn
        tác (<Tex>{"\\mathbf{A}^{-1}"}</Tex>) hay không.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Bốn cách nhìn phép nhân ma trận AB (Bổ sung cốt lõi)",
      tex: "\\mathbf{A}\\mathbf{B} = \\sum_{k=1}^n \\mathbf{a}_{:,k}\\,\\mathbf{b}_{k,:}",
      body: "(1) Dòng i × Cột j; (2) Mỗi cột của AB là tổ hợp các cột của A; (3) Mỗi dòng của AB là tổ hợp các dòng của B; và (4) Tổng các ma trận hạng-1 (tích ngoài cột × hàng) — nền tảng của SVD!",
    },
    {
      title: "Luật đảo thứ tự khi lấy Chuyển vị & Nghịch đảo (“Shoe-Socks Rule”)",
      tex: "(\\mathbf{A}\\mathbf{B})^T = \\mathbf{B}^T\\mathbf{A}^T, \\qquad (\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}",
      body: "Đi tất trước rồi đi giày, lúc cởi phải cởi giày trước rồi mới cởi tất! B tác động trước rồi tới A, nên khi hoàn tác phải đảo A⁻¹ trước rồi mới tới B⁻¹.",
    },
    {
      title: "Vết của ma trận (Trace) & Tính chất hoán vị vòng quanh",
      tex: "\\operatorname{tr}(\\mathbf{A}\\mathbf{B}\\mathbf{C}) = \\operatorname{tr}(\\mathbf{C}\\mathbf{A}\\mathbf{B}), \\quad \\|\\mathbf{A}\\|_F^2 = \\operatorname{tr}(\\mathbf{A}^T\\mathbf{A})",
      body: "Tổng các phần tử trên đường chéo chính bằng tổng các trị riêng và bất biến khi xoay vòng tích ma trận — công cụ số 1 để tính đạo hàm ma trận trong Machine Learning.",
    },
    {
      title: "Khai triển Laplace, Gauss–Jordan [A | I] & Quy tắc Cramer",
      tex: "\\det(\\mathbf{A}\\mathbf{B}) = \\det(\\mathbf{A})\\det(\\mathbf{B}), \\quad \\det(\\mathbf{A}^T) = \\det(\\mathbf{A})",
      body: "Khai triển phần bù đại số có độ phức tạp O(n!) chỉ dùng cho n ≤ 3 hoặc chứng minh lý thuyết; trên máy tính ta khử Gauss về ma trận tam giác để nhân đường chéo trong O(n³).",
    },
  ],
  formulas: [
    {
      title: "Phép nhân Ma trận & Tính không giao hoán",
      caption: "Số cột bên trái phải khớp với số dòng bên phải",
      tex: "\\tok{ABij}{(\\mathbf{A}\\mathbf{B})_{ij}} = \\sum_{k=1}^{\\tok{inner}{n}} A_{ik} B_{kj}, \\qquad \\mathbf{A}\\in\\mathbb{R}^{m\\times \\tok{inner}{n}},\\; \\mathbf{B}\\in\\mathbb{R}^{\\tok{inner}{n}\\times p}",
      tokens,
      why: [
        {
          question: <>Tại sao phép nhân ma trận không nhân từng vị trí tương ứng <Tex>{"A_{ij}B_{ij}"}</Tex> (như phép cộng) mà phải lấy dòng nhân cột?</>,
          answer: (
            <>
              Nhân từng vị trí (gọi là tích Hadamard <Tex>{"\\mathbf{A}\\odot\\mathbf{B}"}</Tex>) không biểu diễn được{" "}
              <em>hợp của hai biến đổi tuyến tính</em>! Định nghĩa dòng nhân cột là cách duy nhất để nếu{" "}
              <Tex>{"\\mathbf{y} = \\mathbf{B}\\mathbf{x}"}</Tex> và <Tex>{"\\mathbf{z} = \\mathbf{A}\\mathbf{y}"}</Tex>{" "}
              thì <Tex>{"\\mathbf{z} = (\\mathbf{A}\\mathbf{B})\\mathbf{x}"}</Tex> đúng với mọi vector <Tex>{"\\mathbf{x}"}</Tex>.
            </>
          ),
        },
        {
          question: <>Tại sao <Tex>{"\\mathbf{A}\\mathbf{B} \\ne \\mathbf{B}\\mathbf{A}"}</Tex> ngay cả khi hai ma trận vuông cùng cỡ?</>,
          answer: (
            <>
              Vì thứ tự hành động hình học trong không gian rất quan trọng: ví dụ lật gương qua trục hoành rồi xoay{" "}
              <Tex>{"90^\\circ"}</Tex> cho kết quả hoàn toàn khác với xoay <Tex>{"90^\\circ"}</Tex> trước rồi mới lật gương!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Kiểm tra không giao hoán",
          title: "Tính AB và BA để thấy sự khác biệt",
          scenario: (
            <>
              Cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 2\\\\ 0 & 1\\end{bmatrix}"}</Tex> (trượt ngang) và{" "}
              <Tex>{"\\mathbf{B} = \\begin{bmatrix}2 & 0\\\\ 3 & 1\\end{bmatrix}"}</Tex>.
            </>
          ),
          steps: [
            <>Tính <Tex>{"\\mathbf{A}\\mathbf{B} = \\begin{bmatrix}1\\cdot 2+2\\cdot 3 & 1\\cdot 0+2\\cdot 1\\\\ 0\\cdot 2+1\\cdot 3 & 0\\cdot 0+1\\cdot 1\\end{bmatrix} = \\begin{bmatrix}8 & 2\\\\ 3 & 1\\end{bmatrix}"}</Tex>.</>,
            <>Tính <Tex>{"\\mathbf{B}\\mathbf{A} = \\begin{bmatrix}2\\cdot 1+0\\cdot 0 & 2\\cdot 2+0\\cdot 1\\\\ 3\\cdot 1+1\\cdot 0 & 3\\cdot 2+1\\cdot 1\\end{bmatrix} = \\begin{bmatrix}2 & 4\\\\ 3 & 7\\end{bmatrix}"}</Tex>.</>,
          ],
          result: <><Tex>{"\\mathbf{A}\\mathbf{B} \\ne \\mathbf{B}\\mathbf{A}"}</Tex>, nhưng để ý <Tex>{"\\det(\\mathbf{A}\\mathbf{B}) = \\det(\\mathbf{B}\\mathbf{A}) = 2"}</Tex>!</>,
        },
        {
          tag: "Góc nhìn tích ngoài",
          title: "Khai triển tích ma trận thành tổng các ma trận hạng 1",
          scenario: (
            <>
              Tính <Tex>{"\\begin{bmatrix}1 & 2\\\\ 3 & 4\\end{bmatrix}\\begin{bmatrix}1 & 0\\\\ 2 & 1\\end{bmatrix}"}</Tex>{" "}
              bằng tổng cột × hàng.
            </>
          ),
          steps: [
            <>Cột 1 của A nhân hàng 1 của B: <Tex>{"\\begin{bmatrix}1\\\\3\\end{bmatrix}[1\\; 0] = \\begin{bmatrix}1 & 0\\\\ 3 & 0\\end{bmatrix}"}</Tex>.</>,
            <>Cột 2 của A nhân hàng 2 của B: <Tex>{"\\begin{bmatrix}2\\\\4\\end{bmatrix}[2\\; 1] = \\begin{bmatrix}4 & 2\\\\ 8 & 4\\end{bmatrix}"}</Tex>.</>,
            <>Cộng hai ma trận hạng 1 lại: <Tex>{"\\begin{bmatrix}5 & 2\\\\ 11 & 4\\end{bmatrix}"}</Tex>.</>,
          ],
          result: <>Cách nhìn cột × hàng này chính là chìa khóa để hiểu nén ma trận hạng thấp trong SVD.</>,
        },
      ],
    },
    {
      title: "Định thức, Ma trận Nghịch đảo & Quy tắc Cramer",
      caption: "Rê chuột lên det(A) và A⁻¹ để đồng bộ với hình bình hành trong Lab 02",
      tex: "\\tok{inv}{\\mathbf{A}^{-1}} = \\frac{1}{\\tok{det}{\\det(\\mathbf{A})}}\\,\\tok{adj}{\\operatorname{adj}(\\mathbf{A})}, \\qquad x_i = \\frac{\\tok{cramer}{\\det(\\mathbf{A}_i(\\mathbf{b}))}}{\\tok{det}{\\det(\\mathbf{A})}}",
      tokens,
      why: [
        {
          question: <>Tại sao <Tex>{"\\det(\\mathbf{A}) = 0"}</Tex> lại khiến ma trận vĩnh viễn mất khả năng nghịch đảo?</>,
          answer: (
            <>
              Về hình học, <Tex>{"\\det(\\mathbf{A}) = 0"}</Tex> nghĩa là hình hộp đơn vị có thể tích bằng 0 sau biến đổi
              — không gian bị ép phẳng xuống ít chiều hơn! Khi đó có vô số điểm đầu vào khác nhau cùng bị dồn vào một điểm
              đầu ra (<Tex>{"\\mathbf{A}\\mathbf{v}=\\mathbf{0}"}</Tex> với <Tex>{"\\mathbf{v}\\ne\\mathbf{0}"}</Tex>),
              nên không có phép toán nào khôi phục lại duy nhất đầu vào ban đầu.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Ví dụ Slide NEU",
          title: "Tìm nghịch đảo 2×2 và kiểm chứng AA⁻¹ = I",
          scenario: (
            <>
              Cho <Tex>{"\\mathbf{A} = \\begin{bmatrix}4 & 1\\\\ 3 & 1\\end{bmatrix}"}</Tex>. Tìm <Tex>{"\\mathbf{A}^{-1}"}</Tex>.
            </>
          ),
          steps: [
            <>Tính định thức: <Tex>{"\\det(\\mathbf{A}) = 4\\cdot 1 - 1\\cdot 3 = 1 \\ne 0"}</Tex>.</>,
            <>Đổi chỗ đường chéo chính, đổi dấu đường chéo phụ: <Tex>{"\\operatorname{adj}(\\mathbf{A}) = \\begin{bmatrix}1 & -1\\\\ -3 & 4\\end{bmatrix}"}</Tex>.</>,
            <>Chia cho <Tex>{"\\det(\\mathbf{A})=1"}</Tex> và thử lại: <Tex>{"\\begin{bmatrix}4&1\\\\3&1\\end{bmatrix}\\begin{bmatrix}1&-1\\\\-3&4\\end{bmatrix} = \\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}"}</Tex>.</>,
          ],
          result: <><Tex>{"\\mathbf{A}^{-1} = \\begin{bmatrix}1 & -1\\\\ -3 & 4\\end{bmatrix}"}</Tex>.</>,
        },
        {
          tag: "Quy tắc Cramer",
          title: "Giải hệ 2x₁ + x₂ = 5, x₁ − x₂ = 1 bằng tỉ số diện tích",
          scenario: (
            <>
              Áp dụng công thức Cramer với <Tex>{"\\mathbf{A} = \\begin{bmatrix}2 & 1\\\\ 1 & -1\\end{bmatrix}"}</Tex>,{" "}
              <Tex>{"\\mathbf{b} = [5, 1]^T"}</Tex>.
            </>
          ),
          steps: [
            <>Định thức gốc: <Tex>{"D = \\det(\\mathbf{A}) = -2 - 1 = -3"}</Tex>.</>,
            <>Thay cột 1 bằng <Tex>{"\\mathbf{b}"}</Tex>: <Tex>{"D_1 = \\det\\begin{bmatrix}5 & 1\\\\ 1 & -1\\end{bmatrix} = -6 \\implies x_1 = \\frac{-6}{-3} = 2"}</Tex>.</>,
            <>Thay cột 2 bằng <Tex>{"\\mathbf{b}"}</Tex>: <Tex>{"D_2 = \\det\\begin{bmatrix}2 & 5\\\\ 1 & 1\\end{bmatrix} = -3 \\implies x_2 = \\frac{-3}{-3} = 1"}</Tex>.</>,
          ],
          result: <>Nghiệm <Tex>{"(x_1, x_2) = (2, 1)"}</Tex>.</>,
        },
      ],
    },
  ],
  lab: <MatrixDetAndInverseLab />,
  experiments: [
    <>Bấm <strong>Slide [[4,1],[3,1]]</strong> rồi chuyển sang tab <strong>Khử [A | I]</strong> để theo dõi từng bước vế trái hóa thành <Tex>{"\\mathbf{I}"}</Tex> còn vế phải hiện ra <Tex>{"\\mathbf{A}^{-1}"}</Tex>.</>,
    <>Ở tab <strong>Hình học det(A)</strong>, bấm <strong>Lật gương (det=−1)</strong>: cột xanh và cột cam đổi thứ tự ngược chiều kim đồng hồ làm hình bình hành chuyển sang màu tím (định thức âm).</>,
    <>Bấm <strong>Ép bẹp (det=0)</strong>: hai cột chập làm một đường thẳng, diện tích = 0 và trạng thái báo <em>Không khả nghịch</em>.</>,
    <>Kéo <Tex>{"a_{11}"}</Tex> tăng gấp đôi và <Tex>{"a_{22}"}</Tex> giữ nguyên khi <Tex>{"b=c=0"}</Tex> để thấy diện tích tỉ lệ thuận với từng cạnh.</>,
  ],
  mlApplications: [
    {
      domain: "Transformer & LLMs",
      title: "Phép nhân Lô (Batched GEMM) & Self-Attention",
      formulaTex: "\\operatorname{Attention}(\\mathbf{Q},\\mathbf{K},\\mathbf{V}) = \\operatorname{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^T}{\\sqrt{d_k}}\\right)\\mathbf{V}",
      description:
        "Hơn 95% thời gian GPU khi chạy ChatGPT hay Gemini là thực hiện phép nhân ma trận QKᵀ và nhân tiếp với V trên các Tensor Core chuyên dụng.",
    },
    {
      domain: "Mô hình Sinh (Generative AI)",
      title: "Định thức Jacobian trong Normalizing Flows",
      formulaTex: "p_X(\\mathbf{x}) = p_Z(f^{-1}(\\mathbf{x}))\\cdot \\left|\\det J_{f^{-1}}(\\mathbf{x})\\right|",
      description:
        "Khi biến đổi một phân phối chuẩn đơn giản thành ảnh phức tạp qua chuỗi ánh xạ khả nghịch, |det J| chính là hệ số hiệu chỉnh mật độ xác suất do co giãn thể tích!",
    },
    {
      domain: "Phân phối Chuẩn Nhiều chiều",
      title: "Mật độ Gaussian Đa biến & Khoảng cách Mahalanobis",
      formulaTex: "\\mathcal{N}(\\mathbf{x}\\mid\\boldsymbol{\\mu},\\boldsymbol{\\Sigma}) \\propto |\\det\\boldsymbol{\\Sigma}|^{-1/2}\\exp\\!\\big(-\\tfrac{1}{2}(\\mathbf{x}-\\boldsymbol{\\mu})^T\\boldsymbol{\\Sigma}^{-1}(\\mathbf{x}-\\boldsymbol{\\mu})\\big)",
      description:
        "Cả định thức det(Σ) lẫn ma trận nghịch đảo Σ⁻¹ đều xuất hiện trực tiếp trong công thức phân phối chuẩn của Gaussian Mixture Models và QDA.",
    },
  ],
  exercises: [
    {
      title: "Tính định thức và tìm nghịch đảo bằng cả hai cách",
      level: "Cơ bản",
      formulaTex: "\\mathbf{A} = \\begin{bmatrix}3 & 1\\\\ 2 & 1\\end{bmatrix}",
      question: (
        <>
          Tính <Tex>{"\\det(\\mathbf{A})"}</Tex> và viết <Tex>{"\\mathbf{A}^{-1}"}</Tex> cho{" "}
          <Tex>{"\\mathbf{A} = \\begin{bmatrix}3 & 1\\\\ 2 & 1\\end{bmatrix}"}</Tex>, sau đó dùng <Tex>{"\\mathbf{A}^{-1}"}</Tex>{" "}
          giải nhanh <Tex>{"\\mathbf{A}\\mathbf{x} = [7, 5]^T"}</Tex>.
        </>
      ),
      hint: <>Dùng <Tex>{"\\mathbf{x} = \\mathbf{A}^{-1}\\mathbf{b}"}</Tex> sau khi có <Tex>{"\\mathbf{A}^{-1}"}</Tex>.</>,
      steps: [
        <>Ta có <Tex>{"\\det(\\mathbf{A}) = 3\\cdot 1 - 1\\cdot 2 = 1"}</Tex>.</>,
        <>Suy ra <Tex>{"\\mathbf{A}^{-1} = \\begin{bmatrix}1 & -1\\\\ -2 & 3\\end{bmatrix}"}</Tex>.</>,
        <>Nhân với <Tex>{"\\mathbf{b}"}</Tex>: <Tex>{"\\mathbf{x} = \\begin{bmatrix}1 & -1\\\\ -2 & 3\\end{bmatrix}\\begin{bmatrix}7\\\\5\\end{bmatrix} = \\begin{bmatrix}2\\\\1\\end{bmatrix}"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\det(\\mathbf{A}) = 1"}</Tex>, <Tex>{"\\mathbf{A}^{-1} = \\begin{bmatrix}1&-1\\\\-2&3\\end{bmatrix}"}</Tex>, và <Tex>{"\\mathbf{x} = (2, 1)"}</Tex>.</>,
    },
    {
      title: "Tính định thức ma trận 3×3 bằng phép biến đổi dòng về dạng tam giác",
      level: "Vận dụng",
      formulaTex: "\\det(\\mathbf{U}) = u_{11}u_{22}u_{33}",
      question: (
        <>
          Tính định thức của <Tex>{"\\mathbf{A} = \\begin{bmatrix}2 & 1 & 3\\\\ 4 & 5 & 7\\\\ -2 & 2 & 0\\end{bmatrix}"}</Tex>{" "}
          bằng cách khử Gauss (không khai triển bung bét).
        </>
      ),
      hint: <>Cộng bội của một dòng vào dòng khác hoàn toàn <strong>không làm đổi định thức</strong>!</>,
      steps: [
        <>Thực hiện <Tex>{"R_2 \\leftarrow R_2 - 2R_1"}</Tex> và <Tex>{"R_3 \\leftarrow R_3 + R_1"}</Tex> (det không đổi): được hàng 2 là <Tex>{"[0, 3, 1]"}</Tex>, hàng 3 là <Tex>{"[0, 3, 3]"}</Tex>.</>,
        <>Thực hiện tiếp <Tex>{"R_3 \\leftarrow R_3 - R_2"}</Tex>: hàng 3 thành <Tex>{"[0, 0, 2]"}</Tex>.</>,
        <>Ma trận tam giác trên có đường chéo <Tex>{"(2, 3, 2)"}</Tex> nên <Tex>{"\\det(\\mathbf{A}) = 2 \\times 3 \\times 2 = 12"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\det(\\mathbf{A}) = 12"}</Tex> (do <Tex>{"12 \\ne 0"}</Tex>, ma trận khả nghịch).</>,
    },
    {
      title: "Chứng minh công thức nghịch đảo của ma trận tích và định thức nghịch đảo",
      level: "Nâng cao",
      formulaTex: "\\det(\\mathbf{A}^{-1}) = \\dfrac{1}{\\det(\\mathbf{A})}",
      question: (
        <>
          Cho <Tex>{"\\mathbf{A}, \\mathbf{B}"}</Tex> vuông khả nghịch cỡ <Tex>{"n\\times n"}</Tex>. Chứng minh{" "}
          <Tex>{"(\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}"}</Tex> và{" "}
          <Tex>{"\\det(\\mathbf{A}^{-1}) = 1/\\det(\\mathbf{A})"}</Tex>.
        </>
      ),
      hint: <>Dùng tính kết hợp của phép nhân ma trận và tính chất <Tex>{"\\det(\\mathbf{X}\\mathbf{Y}) = \\det(\\mathbf{X})\\det(\\mathbf{Y})"}</Tex>.</>,
      steps: [
        <>Xét tích <Tex>{"(\\mathbf{A}\\mathbf{B})(\\mathbf{B}^{-1}\\mathbf{A}^{-1}) = \\mathbf{A}(\\mathbf{B}\\mathbf{B}^{-1})\\mathbf{A}^{-1} = \\mathbf{A}\\mathbf{I}\\mathbf{A}^{-1} = \\mathbf{I}"}</Tex>, suy ra <Tex>{"(\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}"}</Tex>.</>,
        <>Từ <Tex>{"\\mathbf{A}\\mathbf{A}^{-1} = \\mathbf{I}"}</Tex>, lấy định thức hai vế: <Tex>{"\\det(\\mathbf{A})\\det(\\mathbf{A}^{-1}) = \\det(\\mathbf{I}) = 1"}</Tex>.</>,
        <>Vì <Tex>{"\\mathbf{A}"}</Tex> khả nghịch nên <Tex>{"\\det(\\mathbf{A}) \\ne 0"}</Tex>, chia hai vế cho <Tex>{"\\det(\\mathbf{A})"}</Tex> ta có đpcm.</>,
      ],
      answer: <><Tex>{"(\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}"}</Tex> và <Tex>{"\\det(\\mathbf{A}^{-1}) = [\\det(\\mathbf{A})]^{-1}"}</Tex>.</>,
    },
    {
      title: "Thứ tự kết hợp nhân chuỗi ma trận giúp tăng tốc hàng nghìn lần (LoRA / Attention)",
      level: "Ứng dụng ML",
      formulaTex: "(\\mathbf{u}\\mathbf{v}^T)\\mathbf{x} = \\mathbf{u}(\\mathbf{v}^T\\mathbf{x})",
      question: (
        <>
          Trong kỹ thuật <strong>LoRA</strong> tinh chỉnh LLM, trọng số cập nhật có dạng <Tex>{"\\Delta\\mathbf{W} = \\mathbf{B}\\mathbf{A}"}</Tex>{" "}
          với <Tex>{"\\mathbf{B} \\in \\mathbb{R}^{4096\\times 8}"}</Tex>, <Tex>{"\\mathbf{A} \\in \\mathbb{R}^{8\\times 4096}"}</Tex>.
          So sánh số phép nhân vô hướng khi tính <Tex>{"(\\mathbf{B}\\mathbf{A})\\mathbf{x}"}</Tex> so với{" "}
          <Tex>{"\\mathbf{B}(\\mathbf{A}\\mathbf{x})"}</Tex> cho 1 vector <Tex>{"\\mathbf{x} \\in \\mathbb{R}^{4096}"}</Tex>.
        </>
      ),
      hint: <>Nhân ma trận <Tex>{"m\\times k"}</Tex> với <Tex>{"k\\times p"}</Tex> tốn <Tex>{"m\\cdot k\\cdot p"}</Tex> phép nhân.</>,
      steps: [
        <>Cách 1 — tính <Tex>{"\\mathbf{M} = \\mathbf{B}\\mathbf{A}"}</Tex> cỡ <Tex>{"4096\\times 4096"}</Tex> trước: tốn <Tex>{"4096 \\times 8 \\times 4096 \\approx 1.34 \\times 10^8"}</Tex> phép nhân, cộng thêm <Tex>{"4096^2 \\approx 1.67\\times 10^7"}</Tex> khi nhân <Tex>{"\\mathbf{x}"}</Tex>.</>,
        <>Cách 2 — ngoặc phải <Tex>{"\\mathbf{y} = \\mathbf{A}\\mathbf{x}"}</Tex> (vector <Tex>{"8\\times 1"}</Tex>) rồi <Tex>{"\\mathbf{B}\\mathbf{y}"}</Tex>: chỉ tốn <Tex>{"8\\times 4096 + 4096\\times 8 = 65{,}536"}</Tex> phép nhân!</>,
      ],
      answer: <>Nhờ tính kết hợp <Tex>{"(\\mathbf{B}\\mathbf{A})\\mathbf{x} = \\mathbf{B}(\\mathbf{A}\\mathbf{x})"}</Tex>, đặt ngoặc đúng giúp nhanh hơn <strong>hơn 2,300 lần</strong>!</>,
    },
  ],
  takeaways: [
    <>Tích ma trận <Tex>{"\\mathbf{A}\\mathbf{B}"}</Tex> biểu diễn hợp của hai phép biến đổi tuyến tính nên có tính kết hợp nhưng không giao hoán.</>,
    <>Định thức <Tex>{"\\det(\\mathbf{A})"}</Tex> đo tỉ lệ phóng đại diện tích/thể tích có hướng; <Tex>{"\\mathbf{A}"}</Tex> khả nghịch <Tex>{"\\iff \\det(\\mathbf{A}) \\ne 0"}</Tex>.</>,
    <>Khi đảo ngược hay chuyển vị một chuỗi tích, phải đảo ngược thứ tự các nhân tử: <Tex>{"(\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}"}</Tex>.</>,
    <>Thứ tự đặt dấu ngoặc trong chuỗi nhân ma trận quyết định chi phí tính toán sống còn trong Deep Learning (LoRA, Linear Attention).</>,
  ],
};

export default function Topic02Matrices() {
  return <CompleteTopic data={data} />;
}
