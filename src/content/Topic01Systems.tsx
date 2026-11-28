"use client";

import { useEffect, useMemo, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Segmented, Slider } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { fmtNum, traceGaussJordan, type Matrix } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  rankA: {
    label: "Hạng ma trận hệ số rank(A)",
    desc: "Số cột biến sở hữu chốt (pivot) sau khi khử bậc thang.",
    live: "rankA",
    color: ACCENT,
  },
  rankAug: {
    label: "Hạng ma trận bổ sung rank([A | b])",
    desc: "Nếu lớn hơn rank(A), nghĩa là cột vế phải có chốt riêng (dòng 0 = c ≠ 0) nên hệ vô nghiệm.",
    live: "rankAug",
    color: CORAL,
  },
  nfree: {
    label: "Số biến tự do n − rank(A)",
    desc: "Số ẩn không có pivot — bằng đúng số chiều của không gian nghiệm.",
    live: "free",
    color: PURPLE,
  },
  xp: {
    label: "Nghiệm riêng xₚ",
    desc: "Một điểm cụ thể thỏa Axₚ = b (dịch chuyển không gian nghiệm khỏi gốc tọa độ).",
    color: GREEN,
  },
  xh: {
    label: "Nghiệm thuần nhất xₕ ∈ Null(A)",
    desc: "Mọi vector thỏa Axₕ = 0; cộng thêm vào xₚ vẫn giữ nguyên Ax = b.",
    color: PURPLE,
  },
  L: {
    label: "Ma trận tam giác dưới L",
    desc: "Đường chéo toàn số 1, lưu lại đúng các hệ số nhân đã dùng để khử bên dưới mỗi pivot.",
    color: ACCENT,
  },
  U: {
    label: "Ma trận bậc thang trên U",
    desc: "Kết quả sau khử xuôi Gauss, chứa các phần tử pivot trên đường chéo.",
    color: GREEN,
  },
};

const PRESETS: { id: string; label: string; matrix: Matrix; desc: string }[] = [
  {
    id: "unique",
    label: "1 nghiệm (Slide 3×3)",
    matrix: [
      [1, 1, 1, 3],
      [2, 3, 7, 0],
      [1, 3, -2, 17],
    ],
    desc: "Cả 3 cột biến đều có pivot: nghiệm duy nhất (x₁, x₂, x₃) = (1, 4, −2).",
  },
  {
    id: "infinite",
    label: "Vô số nghiệm",
    matrix: [
      [1, 1, 1, -1],
      [1, 0, 2, 1],
      [2, 1, 3, 0],
    ],
    desc: "Dòng 3 là tổng 2 dòng đầu nên triệt tiêu về 0 = 0; còn 1 biến tự do x₃ = t.",
  },
  {
    id: "none",
    label: "Vô nghiệm",
    matrix: [
      [1, 1, 1, 1],
      [2, 3, 1, 4],
      [3, 4, 2, 7],
    ],
    desc: "Xuất hiện hàng mâu thuẫn [0  0  0 | 2] (tức 0 = 2): ba mặt phẳng không có điểm chung.",
  },
];

function GaussAndGeometryLab() {
  const store = useLiveStore();
  const [tab, setTab] = useState<"rref" | "geo2d">("rref");
  const [presetId, setPresetId] = useState("unique");
  const [stepIdx, setStepIdx] = useState(0);

  // 2D geometric system: x + y = 4 and 2x + a22*y = b2
  const [a22, setA22] = useState(2);
  const [b2, setB2] = useState(5);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const trace = useMemo(
    () =>
      tab === "rref"
        ? traceGaussJordan(preset.matrix, true)
        : traceGaussJordan(
            [
              [1, 1, 4],
              [2, a22, b2],
            ],
            true,
          ),
    [tab, preset.matrix, a22, b2],
  );

  const clampedStep = Math.min(stepIdx, trace.steps.length - 1);
  const cur = trace.steps[clampedStep];
  const freeVars = trace.status === "inconsistent" ? 0 : trace.numVars - trace.rankA;

  useEffect(() => {
    store.setValues({
      rankA: String(trace.rankA),
      rankAug: String(trace.rankAug),
      free: trace.status === "inconsistent" ? "Vô nghiệm" : String(freeVars),
    });
  }, [store, trace.rankA, trace.rankAug, trace.status, freeVars]);

  const badge = {
    unique: <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">Nghiệm duy nhất</span>,
    infinite: <span className="rounded-full bg-purple/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple">Vô số nghiệm ({freeVars} tự do)</span>,
    inconsistent: <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral">Vô nghiệm (Mâu thuẫn)</span>,
  }[trace.status];

  // 2D plot mapping [-1, 6] x [-1, 6]
  const VB = 360;
  const P0 = 32;
  const S = (VB - 2 * P0) / 7;
  const sx = (x: number) => P0 + (x + 1) * S;
  const sy = (y: number) => VB - P0 - (y + 1) * S;

  return (
    <LabShell
      code="LAB 01"
      title="Khử Gauss–Jordan từng bước & Giao điểm Hình học"
      badge={badge}
      hint={tab === "rref" ? "Ô xanh là Pivot hiện tại · Dòng nhấp nháy là dòng vừa biến đổi" : "Kéo a₂₂ = 2 để hai đường song song, rồi kéo b₂ = 8 để hai đường trùng nhau"}
      toolbar={
        tab === "rref" ? (
          <>
            <LabButton
              variant="primary"
              onClick={() => setStepIdx((s) => Math.min(s + 1, trace.steps.length - 1))}
              disabled={clampedStep >= trace.steps.length - 1}
            >
              Khử bước tiếp →
            </LabButton>
            <LabButton onClick={() => setStepIdx(trace.steps.length - 1)} disabled={clampedStep >= trace.steps.length - 1}>
              Tới RREF
            </LabButton>
            <LabButton onClick={() => setStepIdx(0)} disabled={clampedStep === 0}>
              ↺ Đặt lại
            </LabButton>
          </>
        ) : (
          <>
            <LabButton onClick={() => { setA22(-1); setB2(5); }}>Cắt nhau (a₂₂=−1)</LabButton>
            <LabButton onClick={() => { setA22(2); setB2(5); }}>Song song (Vô nghiệm)</LabButton>
            <LabButton onClick={() => { setA22(2); setB2(8); }}>Trùng nhau (Vô số)</LabButton>
          </>
        )
      }
      controls={
        <>
          <Segmented
            value={tab}
            onChange={(v) => {
              setTab(v);
              setStepIdx(0);
            }}
            options={[
              { value: "rref", label: "Bảng khử [A | b]" },
              { value: "geo2d", label: "Hình học 2 đường" },
            ]}
          />

          {tab === "rref" ? (
            <div className="mt-1 flex flex-col gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id);
                    setStepIdx(0);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                    presetId === p.id
                      ? "border-accent bg-accent-soft/60 font-semibold text-ink"
                      : "border-line bg-paper/50 text-ink-2 hover:text-ink"
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <p className="px-1 pt-1 text-xs leading-relaxed text-muted">{preset.desc}</p>
            </div>
          ) : (
            <div className="fade-in flex flex-col gap-1">
              <div className="px-2 py-1 text-xs text-muted">
                Phương trình 1: <Tex>{"x_1 + x_2 = 4"}</Tex>
                <br />
                Phương trình 2: <Tex>{`2x_1 + (${fmtNum(a22)})x_2 = ${fmtNum(b2)}`}</Tex>
              </div>
              <Slider label="Hệ số a₂₂" tex="a_{22}" value={a22} min={-2} max={4} step={0.5} onChange={setA22} />
              <Slider label="Vế phải b₂" tex="b_2" value={b2} min={0} max={10} step={0.5} onChange={setB2} />
            </div>
          )}
        </>
      }
      stats={[
        { label: "Bước khử", value: `${clampedStep + 1} / ${trace.steps.length}` },
        { label: "rank(A)", value: String(trace.rankA), tok: "rankA", color: ACCENT },
        { label: "rank([A | b])", value: String(trace.rankAug), tok: "rankAug", color: CORAL },
        { label: "Biến tự do", value: trace.status === "inconsistent" ? "—" : String(freeVars), tok: "nfree", color: PURPLE },
      ]}
    >
      {tab === "rref" ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center p-6">
          <div className="mb-3 rounded-full border border-line bg-surface px-3.5 py-1 font-mono text-xs text-accent">
            {cur.action}
          </div>

          <div className="bracket-matrix my-3">
            <div className="grid gap-2">
              {cur.matrix.map((row, rIdx) => {
                const isChanged = cur.changedRows.includes(rIdx);
                const isBadRow =
                  rIdx === row.length - 1 ||
                  (row.slice(0, -1).every((v) => Math.abs(v) < 1e-8) && Math.abs(row[row.length - 1]) > 1e-8);
                return (
                  <div
                    key={`${clampedStep}-${rIdx}`}
                    className={`flex items-center gap-3 rounded-lg px-2 py-1 font-mono text-base ${
                      isChanged ? "cell-flash bg-accent-soft/50" : ""
                    } ${
                      row.slice(0, -1).every((v) => Math.abs(v) < 1e-8) && Math.abs(row[row.length - 1]) > 1e-8
                        ? "bg-coral-soft/70 text-coral"
                        : ""
                    }`}
                  >
                    {row.map((val, cIdx) => {
                      const isRhs = cIdx === row.length - 1;
                      const isPivot = cur.pivotRow === rIdx && cur.pivotCol === cIdx;
                      return (
                        <span
                          key={cIdx}
                          className={`min-w-[44px] text-center tabular-nums ${
                            isRhs ? "border-l border-line pl-3 font-bold text-coral" : ""
                          } ${
                            isPivot
                              ? "rounded-md bg-accent px-1.5 py-0.5 font-bold text-white"
                              : isBadRow && isRhs && row.slice(0, -1).every((v) => Math.abs(v) < 1e-8)
                                ? "font-bold text-coral"
                                : ""
                          }`}
                        >
                          {fmtNum(val)}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-2 max-w-md text-center text-xs text-muted">
            Cột biến có số 1 dẫn đầu là <strong>ẩn cơ sở (pivot)</strong>; cột không có pivot là{" "}
            <strong>ẩn tự do</strong>.
          </p>
        </div>
      ) : (
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
          {Array.from({ length: 8 }, (_, i) => i - 1).map((k) => (
            <g key={k}>
              <line x1={sx(k)} y1={sy(-1)} x2={sx(k)} y2={sy(6)} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
              <line x1={sx(-1)} y1={sy(k)} x2={sx(6)} y2={sy(k)} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.7} />
            </g>
          ))}
          {/* Line 1: x + y = 4 -> (-1, 5) to (5, -1) */}
          <line x1={sx(-1)} y1={sy(5)} x2={sx(5)} y2={sy(-1)} stroke="var(--accent)" strokeWidth={2.6} />
          {/* Line 2: 2x + a22*y = b2 */}
          {Math.abs(a22) > 0.05 ? (
            <line
              x1={sx(-1)}
              y1={sy((b2 + 2) / a22)}
              x2={sx(6)}
              y2={sy((b2 - 12) / a22)}
              stroke="var(--coral)"
              strokeWidth={2.6}
              strokeDasharray={Math.abs(a22 - 2) < 1e-6 && Math.abs(b2 - 8) < 1e-6 ? "6 4" : undefined}
            />
          ) : (
            <line x1={sx(b2 / 2)} y1={sy(-1)} x2={sx(b2 / 2)} y2={sy(6)} stroke="var(--coral)" strokeWidth={2.6} />
          )}

          {/* Unique intersection when det = a22 - 2 != 0 */}
          {Math.abs(a22 - 2) > 1e-6 && (() => {
            const det = a22 - 2;
            const ix = (4 * a22 - b2) / det;
            const iy = (b2 - 8) / det;
            return (
              <g>
                <circle cx={sx(ix)} cy={sy(iy)} r={11} fill="var(--green)" opacity={0.2} />
                <circle cx={sx(ix)} cy={sy(iy)} r={5.5} fill="var(--green)" stroke="var(--surface)" strokeWidth={2} />
                <text x={sx(ix) + 10} y={sy(iy) - 8} className="fill-ink font-mono text-[11px] font-semibold">
                  ({fmtNum(ix)}, {fmtNum(iy)})
                </text>
              </g>
            );
          })()}
        </svg>
      )}
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "he-phuong-trinh",
  intuition: (
    <>
      <P>
        Giải một hệ phương trình tuyến tính <Tex>{"\\mathbf{A}\\mathbf{x} = \\mathbf{b}"}</Tex> không chỉ là chuỗi thao
        tác cộng trừ cơ học. Có hai bức tranh song hành luôn đi cùng nhau: <strong>bức tranh dòng</strong> (tìm giao
        điểm chung của <Tex>{"m"}</Tex> siêu phẳng trong <Tex>{"\\mathbb{R}^n"}</Tex>) và <strong>bức tranh cột</strong>{" "}
        (tìm hệ số pha trộn các cột của <Tex>{"\\mathbf{A}"}</Tex> để tạo thành vector đích <Tex>{"\\mathbf{b}"}</Tex>).
      </P>
      <P>
        Thuật toán <strong>khử Gauss–Jordan</strong> biến đổi ma trận bổ sung <Tex>{"[\\mathbf{A}\\mid\\mathbf{b}]"}</Tex>{" "}
        về dạng bậc thang rút gọn (RREF) mà không làm sứt mẻ tập nghiệm — từ đó phơi bày ngay số nghiệm, biến cơ sở và
        biến tự do.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Ba phép biến đổi dòng sơ cấp & Ma trận sơ cấp Eₖ",
      tex: "[\\mathbf{A}\\mid\\mathbf{b}] \\xrightarrow{\\mathbf{E}_k\\cdots\\mathbf{E}_1} [\\mathbf{R}\\mid\\mathbf{d}]",
      body: "Đổi chỗ 2 dòng, nhân 1 dòng với c ≠ 0, và cộng k lần dòng này vào dòng khác đều tương đương nhân bên trái bởi một ma trận sơ cấp khả nghịch Eᵢ.",
    },
    {
      title: "Dạng bậc thang (REF) vs Bậc thang rút gọn (RREF)",
      tex: "\\text{RREF: mỗi cột pivot là một vector đơn vị } \\mathbf{e}_k",
      body: "REF chỉ khử các phần tử dưới pivot về 0 rồi thế ngược; RREF tiếp tục chuẩn hóa pivot = 1 và khử sạch cả phía trên pivot để đọc nghiệm tức thì.",
    },
    {
      title: "Cấu trúc nghiệm tổng quát: x = xₚ + xₕ",
      tex: "\\mathbf{A}(\\mathbf{x}_p + \\mathbf{x}_h) = \\mathbf{A}\\mathbf{x}_p + \\mathbf{0} = \\mathbf{b}",
      body: "Mọi nghiệm của hệ không thuần nhất đều bằng một nghiệm riêng cố định xₚ cộng với toàn bộ không gian nghiệm thuần nhất Null(A) sinh bởi các biến tự do.",
    },
    {
      title: "Phân tích A = LU (Kiến thức bổ sung quan trọng)",
      tex: "\\mathbf{A}\\mathbf{x} = \\mathbf{b} \\iff \\mathbf{L}\\mathbf{y} = \\mathbf{b},\\; \\mathbf{U}\\mathbf{x} = \\mathbf{y}",
      body: "Khi phải giải hàng nghìn vế phải b khác nhau với cùng ma trận A, ta phân tích A = LU chỉ một lần (O(n³)), sau đó mỗi vế phải chỉ tốn O(n²) thế xuôi và thế ngược!",
    },
  ],
  formulas: [
    {
      title: "Định lý Kronecker–Capelli (Tiêu chuẩn có nghiệm & Số chiều nghiệm)",
      caption: "Rê chuột lên rank(A) và rank([A|b]) để đối chiếu với hệ đang chọn trong Lab 01",
      tex: "\\tok{rankA}{\\operatorname{rank}(\\mathbf{A})} = \\tok{rankAug}{\\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}])} = r \\;\\Longrightarrow\\; \\text{số biến tự do} = \\tok{nfree}{n - r}",
      tokens,
      why: [
        {
          question: <>Tại sao các phép biến đổi dòng sơ cấp tuyệt đối không bao giờ làm thêm hay mất nghiệm?</>,
          answer: (
            <>
              Vì mỗi phép biến đổi dòng tương đương nhân trái bởi ma trận sơ cấp khả nghịch <Tex>{"\\mathbf{E}"}</Tex>:
              nếu <Tex>{"\\mathbf{A}\\mathbf{x}=\\mathbf{b}"}</Tex> thì{" "}
              <Tex>{"\\mathbf{E}\\mathbf{A}\\mathbf{x}=\\mathbf{E}\\mathbf{b}"}</Tex> (chiều xuôi), và nhân lại với{" "}
              <Tex>{"\\mathbf{E}^{-1}"}</Tex> ta quay về hệ cũ (chiều ngược). Hai chiều suy ra nhau nên hai tập nghiệm
              trùng khít 100%!
            </>
          ),
        },
        {
          question: <>Tại sao <Tex>{"\\operatorname{rank}(\\mathbf{A}) < \\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}])"}</Tex> lại đồng nghĩa hệ vô nghiệm?</>,
          answer: (
            <>
              Khi thêm đúng 1 cột <Tex>{"\\mathbf{b}"}</Tex> mà hạng tăng thêm 1, cột cuối cùng chắc chắn chứa một{" "}
              <strong>pivot riêng</strong> ở một hàng mà bên trái toàn số 0: <Tex>{"[0\\; 0\\; \\dots\\; 0 \\mid c]"}</Tex>{" "}
              (<Tex>{"c \\ne 0"}</Tex>). Phương trình đó viết là <Tex>{"0x_1 + \\dots + 0x_n = c \\ne 0"}</Tex> — vô lý!
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Ví dụ Slide NEU",
          title: "Khử Gauss giải hệ 3 ẩn có nghiệm duy nhất",
          scenario: (
            <>
              Giải hệ <Tex>{"x_1 + x_2 + x_3 = 3"}</Tex>, <Tex>{"2x_1 + 3x_2 + 7x_3 = 0"}</Tex>,{" "}
              <Tex>{"x_1 + 3x_2 - 2x_3 = 17"}</Tex>.
            </>
          ),
          steps: [
            <>Khử dưới pivot cột 1 (<Tex>{"R_2 - 2R_1,\\; R_3 - R_1"}</Tex>): thu được <Tex>{"x_2 + 5x_3 = -6"}</Tex> và <Tex>{"2x_2 - 3x_3 = 14"}</Tex>.</>,
            <>Khử tiếp cột 2 (<Tex>{"R_3 - 2R_2"}</Tex>): thu được <Tex>{"-13x_3 = 26 \\implies x_3 = -2"}</Tex>.</>,
            <>Thế ngược: <Tex>{"x_2 = -6 - 5(-2) = 4"}</Tex> và <Tex>{"x_1 = 3 - 4 - (-2) = 1"}</Tex>.</>,
          ],
          result: <><Tex>{"\\operatorname{rank}(\\mathbf{A}) = \\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}]) = 3 = n"}</Tex>, nghiệm duy nhất <Tex>{"(1, 4, -2)"}</Tex>.</>,
        },
        {
          tag: "Hệ có biến tự do",
          title: "Biểu diễn tập nghiệm vô hạn dưới dạng tham số vector",
          scenario: (
            <>
              Sau khử RREF, hệ 3 ẩn còn 2 dòng khác không: <Tex>{"[1\\; 0\\; 2 \\mid 3]"}</Tex> và{" "}
              <Tex>{"[0\\; 1\\; -1 \\mid 4]"}</Tex>.
            </>
          ),
          steps: [
            <>Cột 1 và cột 2 có pivot (<Tex>{"r = 2"}</Tex>); cột 3 không có pivot nên <Tex>{"x_3 = t \\in \\mathbb{R}"}</Tex> là biến tự do (<Tex>{"n - r = 1"}</Tex>).</>,
            <>Rút các ẩn cơ sở theo <Tex>{"t"}</Tex>: <Tex>{"x_1 = 3 - 2t"}</Tex> và <Tex>{"x_2 = 4 + t"}</Tex>.</>,
            <>Tách thành vector: <Tex>{"\\mathbf{x} = [3, 4, 0]^T + t[-2, 1, 1]^T"}</Tex>.</>,
          ],
          result: <>Tập nghiệm là đường thẳng đi qua điểm riêng <Tex>{"(3,4,0)"}</Tex> theo phương vector <Tex>{"(-2,1,1)"}</Tex>.</>,
        },
      ],
    },
    {
      title: "Phân tích Ma trận A = L·U và Cấu trúc Nghiệm x = xₚ + xₕ",
      caption: "Lưu lại quá trình khử Gauss vào hai ma trận tam giác để tái sử dụng siêu tốc",
      tex: "\\mathbf{A} = \\tok{L}{\\mathbf{L}}\\,\\tok{U}{\\mathbf{U}}, \\qquad \\mathbf{x} = \\tok{xp}{\\mathbf{x}_p} + \\tok{xh}{\\mathbf{x}_h}",
      tokens,
      why: [
        {
          question: <>Tại sao trong tính toán khoa học & Machine Learning người ta dùng phân tích <Tex>{"\\mathbf{A} = \\mathbf{L}\\mathbf{U}"}</Tex> thay vì tính ma trận nghịch đảo <Tex>{"\\mathbf{A}^{-1}"}</Tex>?</>,
          answer: (
            <>
              Tính <Tex>{"\\mathbf{A}^{-1}"}</Tex> tốn gấp <strong>3 lần số phép toán</strong> so với phân tích{" "}
              <Tex>{"\\mathbf{L}\\mathbf{U}"}</Tex> và khuếch đại sai số làm tròn dấu phẩy động nghiêm trọng hơn! Trong{" "}
              <code>numpy.linalg.solve(A, b)</code> hay MATLAB <code>A \ b</code>, máy tính luôn phân tích LU chứ không
              bao giờ tính <code>inv(A) @ b</code>.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tính tay LU",
          title: "Tìm phân tích A = LU cho ma trận 2×2",
          scenario: (
            <>
              Phân tích <Tex>{"\\mathbf{A} = \\begin{bmatrix}2 & 3\\\\ 6 & 13\\end{bmatrix}"}</Tex> thành tích{" "}
              <Tex>{"\\mathbf{L}\\mathbf{U}"}</Tex> rồi giải <Tex>{"\\mathbf{A}\\mathbf{x} = [5, 19]^T"}</Tex>.
            </>
          ),
          steps: [
            <>Để khử số 6 ở hàng 2 cột 1, ta lấy <Tex>{"R_2 \\leftarrow R_2 - 3R_1"}</Tex> (hệ số nhân <Tex>{"\\ell_{21} = 3"}</Tex>), thu được <Tex>{"\\mathbf{U} = \\begin{bmatrix}2 & 3\\\\ 0 & 4\\end{bmatrix}"}</Tex>.</>,
            <>Đặt hệ số nhân <Tex>{"\\ell_{21} = 3"}</Tex> vào dưới đường chéo đơn vị: <Tex>{"\\mathbf{L} = \\begin{bmatrix}1 & 0\\\\ 3 & 1\\end{bmatrix}"}</Tex>.</>,
            <>Thế xuôi <Tex>{"\\mathbf{L}\\mathbf{y} = [5, 19]^T \\implies y_1 = 5,\\, y_2 = 19 - 3(5) = 4"}</Tex>; thế ngược <Tex>{"\\mathbf{U}\\mathbf{x} = [5, 4]^T \\implies x_2 = 1,\\, x_1 = 1"}</Tex>.</>,
          ],
          result: <><Tex>{"\\mathbf{A} = \\begin{bmatrix}1&0\\\\3&1\\end{bmatrix}\\begin{bmatrix}2&3\\\\0&4\\end{bmatrix}"}</Tex> và nghiệm là <Tex>{"\\mathbf{x} = (1, 1)"}</Tex>.</>,
        },
        {
          tag: "Cấu trúc Affine",
          title: "Kiểm tra tổng hai nghiệm của hệ không thuần nhất",
          scenario: (
            <>
              Giả sử <Tex>{"\\mathbf{u}"}</Tex> và <Tex>{"\\mathbf{v}"}</Tex> cùng là nghiệm của{" "}
              <Tex>{"\\mathbf{A}\\mathbf{x} = \\mathbf{b}"}</Tex> (với <Tex>{"\\mathbf{b} \\ne \\mathbf{0}"}</Tex>). Hỏi{" "}
              <Tex>{"\\mathbf{u} + \\mathbf{v}"}</Tex> và <Tex>{"\\mathbf{u} - \\mathbf{v}"}</Tex> thỏa phương trình nào?
            </>
          ),
          steps: [
            <>Tính <Tex>{"\\mathbf{A}(\\mathbf{u} + \\mathbf{v}) = \\mathbf{A}\\mathbf{u} + \\mathbf{A}\\mathbf{v} = \\mathbf{b} + \\mathbf{b} = 2\\mathbf{b} \\ne \\mathbf{b}"}</Tex> (nên tập nghiệm không đóng dưới phép cộng!).</>,
            <>Tính hiệu: <Tex>{"\\mathbf{A}(\\mathbf{u} - \\mathbf{v}) = \\mathbf{b} - \\mathbf{b} = \\mathbf{0} \\implies \\mathbf{u} - \\mathbf{v} \\in \\operatorname{Null}(\\mathbf{A})"}</Tex>.</>,
          ],
          result: <>Hiệu hai nghiệm bất kỳ luôn thuộc không gian thuần nhất <Tex>{"\\operatorname{Null}(\\mathbf{A})"}</Tex>; trung bình cộng <Tex>{"\\frac{1}{2}(\\mathbf{u}+\\mathbf{v})"}</Tex> mới là nghiệm của <Tex>{"\\mathbf{A}\\mathbf{x}=\\mathbf{b}"}</Tex>!</>,
        },
      ],
    },
  ],
  lab: <GaussAndGeometryLab />,
  experiments: [
    <>Chọn <strong>1 nghiệm (Slide 3×3)</strong> và bấm <em>Khử bước tiếp →</em> từng lần: quan sát mỗi pivot hóa thành 1 và quét sạch cả cột của nó thành 0.</>,
    <>Chuyển sang <strong>Vô nghiệm</strong>, bấm tới cuối để thấy hàng mâu thuẫn được tô đỏ <Tex>{"[0\\; 0\\; 0 \\mid 2]"}</Tex> làm <Tex>{"\\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}]) > \\operatorname{rank}(\\mathbf{A})"}</Tex>.</>,
    <>Bật tab <strong>Hình học 2 đường</strong>: bấm lần lượt 3 nút Cắt nhau · Song song · Trùng nhau để nối trực giác hình học với số hạng ma trận.</>,
    <>Rê chuột lên <Tex>{"n - r"}</Tex> trong công thức F1 để kiểm tra số biến tự do đồng bộ thời gian thực với bảng thông số bên phải.</>,
  ],
  mlApplications: [
    {
      domain: "Hồi quy & Kinh tế lượng",
      title: "Giải hệ Phương trình chuẩn bằng LU / Cholesky",
      formulaTex: "(\\mathbf{X}^T\\mathbf{X})\\mathbf{w} = \\mathbf{X}^T\\mathbf{y}",
      description:
        "Thay vì nghịch đảo ma trận (XᵀX)⁻¹, các thư viện học máy giải trực tiếp hệ tuyến tính vuông A·w = b bằng phân tích Cholesky/LU nhanh và chính xác hơn gấp nhiều lần.",
    },
    {
      domain: "Mô hình Ngôn ngữ & Deep Learning",
      title: "Hệ Underdetermined (n ≫ m) & Hiện tượng Double Descent",
      formulaTex: "n_{\\text{tham số}} \\gg m_{\\text{mẫu}} \\implies \\text{vô số nghiệm khớp 100\\%}",
      description:
        "Mạng neural hiện đại có số tham số nhiều hơn số mẫu dữ liệu (nhiều biến tự do); Gradient Descent ngầm chọn nghiệm có chuẩn nhỏ nhất trong không gian nghiệm vô hạn.",
    },
    {
      domain: "Đồ thị & Quy hoạch tuyến tính",
      title: "Nghiệm cơ sở (Basic Solutions) trong Thuật toán Đơn hình",
      formulaTex: "n - m \\text{ biến không cơ sở} = 0",
      description:
        "Trong tối ưu chuỗi cung ứng (Linear Programming), mỗi đỉnh của đa diện khả thi chính là một nghiệm cơ sở thu được bằng cách cho các biến tự do bằng 0.",
    },
  ],
  exercises: [
    {
      title: "Giải hệ 2 ẩn và đọc hình học giao điểm",
      level: "Cơ bản",
      formulaTex: "x + y = 5,\\; x - y = 1",
      question: (
        <>
          Viết ma trận bổ sung của hệ <Tex>{"x + y = 5"}</Tex> và <Tex>{"x - y = 1"}</Tex>, đưa về dạng bậc thang rút gọn
          RREF và nêu ý nghĩa hình học.
        </>
      ),
      hint: <>Lấy <Tex>{"R_2 \\leftarrow R_2 - R_1"}</Tex> để khử <Tex>{"x"}</Tex> ở hàng 2 trước.</>,
      steps: [
        <>Ma trận bổ sung: <Tex>{"\\begin{bmatrix}1 & 1 & | & 5\\\\ 1 & -1 & | & 1\\end{bmatrix}"}</Tex>.</>,
        <>Thực hiện <Tex>{"R_2 \\leftarrow R_2 - R_1"}</Tex> được <Tex>{"[0\\; -2 \\mid -4]"}</Tex>, chia cho <Tex>{"-2"}</Tex> được <Tex>{"[0\\; 1 \\mid 2]"}</Tex>.</>,
        <>Khử ngược <Tex>{"R_1 \\leftarrow R_1 - R_2"}</Tex> thu được RREF <Tex>{"\\begin{bmatrix}1 & 0 & | & 3\\\\ 0 & 1 & | & 2\\end{bmatrix}"}</Tex>.</>,
      ],
      answer: <>Nghiệm duy nhất <Tex>{"(x, y) = (3, 2)"}</Tex> — hai đường thẳng vuông góc cắt nhau tại đúng một điểm.</>,
    },
    {
      title: "Biện luận theo tham số m để hệ có nghiệm duy nhất, vô nghiệm, vô số nghiệm",
      level: "Vận dụng",
      formulaTex: "\\operatorname{rank}(\\mathbf{A}) \\;\\text{vs}\\; \\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}])",
      question: (
        <>
          Cho hệ phương trình <Tex>{"x + y + z = 2"}</Tex>, <Tex>{"x + 2y + 3z = 5"}</Tex>, và{" "}
          <Tex>{"2x + 3y + mz = c"}</Tex>. Tìm điều kiện của <Tex>{"m, c"}</Tex> ứng với 3 trường hợp nghiệm.
        </>
      ),
      hint: <>Lấy <Tex>{"R_2 - R_1"}</Tex> rồi <Tex>{"R_3 - 2R_1"}</Tex>, sau đó khử tiếp theo hàng 2.</>,
      steps: [
        <>Từ <Tex>{"[\\mathbf{A}\\mid\\mathbf{b}]"}</Tex>, thực hiện <Tex>{"R_2 - R_1"}</Tex> được <Tex>{"[0\\; 1\\; 2 \\mid 3]"}</Tex> và <Tex>{"R_3 - 2R_1"}</Tex> được <Tex>{"[0\\; 1\\; m-2 \\mid c-4]"}</Tex>.</>,
        <>Thực hiện <Tex>{"R_3 - R_2"}</Tex> thu được hàng cuối <Tex>{"[0\\; 0\\; m-4 \\mid c-7]"}</Tex>.</>,
        <>Nếu <Tex>{"m \\ne 4"}</Tex>: có đủ 3 pivot nên hệ có <strong>nghiệm duy nhất</strong> với mọi <Tex>{"c"}</Tex>. Nếu <Tex>{"m = 4, c \\ne 7"}</Tex>: hàng cuối thành <Tex>{"0 = c-7 \\ne 0"}</Tex> nên <strong>vô nghiệm</strong>. Nếu <Tex>{"m = 4, c = 7"}</Tex>: còn 2 pivot nên <strong>vô số nghiệm</strong> (1 biến tự do).</>,
      ],
      answer: <>Nghiệm duy nhất khi <Tex>{"m \\ne 4"}</Tex>; vô nghiệm khi <Tex>{"m = 4, c \\ne 7"}</Tex>; vô số nghiệm khi <Tex>{"m = 4, c = 7"}</Tex>.</>,
    },
    {
      title: "Tìm phân tích LU và đếm số phép toán tiết kiệm được",
      level: "Nâng cao",
      formulaTex: "\\mathbf{A} = \\mathbf{L}\\mathbf{U}",
      question: (
        <>
          Tìm phân tích <Tex>{"\\mathbf{A} = \\mathbf{L}\\mathbf{U}"}</Tex> cho{" "}
          <Tex>{"\\mathbf{A} = \\begin{bmatrix}1 & 2 & 1\\\\ 2 & 5 & 3\\\\ -1 & 1 & 2\\end{bmatrix}"}</Tex>.
        </>
      ),
      hint: <>Lưu các hệ số nhân <Tex>{"\\ell_{21}=2,\\; \\ell_{31}=-1"}</Tex> ở bước 1 và <Tex>{"\\ell_{32}"}</Tex> ở bước 2 vào ma trận <Tex>{"\\mathbf{L}"}</Tex>.</>,
      steps: [
        <>Bước 1 (<Tex>{"\\ell_{21}=2, \\ell_{31}=-1"}</Tex>): lấy <Tex>{"R_2 - 2R_1"}</Tex> và <Tex>{"R_3 - (-1)R_1"}</Tex> được hàng 2 là <Tex>{"[0, 1, 1]"}</Tex>, hàng 3 là <Tex>{"[0, 3, 3]"}</Tex>.</>,
        <>Bước 2 (<Tex>{"\\ell_{32}=3"}</Tex>): lấy <Tex>{"R_3 - 3R_2"}</Tex> được hàng 3 là <Tex>{"[0, 0, 0]"}</Tex> nên <Tex>{"\\mathbf{U} = \\begin{bmatrix}1&2&1\\\\0&1&1\\\\0&0&0\\end{bmatrix}"}</Tex>.</>,
        <>Ghép các hệ số nhân vào <Tex>{"\\mathbf{L}"}</Tex>: <Tex>{"\\mathbf{L} = \\begin{bmatrix}1&0&0\\\\2&1&0\\\\-1&3&1\\end{bmatrix}"}</Tex> (nhân thử <Tex>{"\\mathbf{L}\\mathbf{U}"}</Tex> ra đúng <Tex>{"\\mathbf{A}"}</Tex>, đồng thời thấy ngay <Tex>{"\\operatorname{rank}(\\mathbf{A})=2"}</Tex>).</>,
      ],
      answer: <><Tex>{"\\mathbf{L} = \\begin{bmatrix}1&0&0\\\\2&1&0\\\\-1&3&1\\end{bmatrix}"}</Tex> và <Tex>{"\\mathbf{U} = \\begin{bmatrix}1&2&1\\\\0&1&1\\\\0&0&0\\end{bmatrix}"}</Tex>.</>,
    },
    {
      title: "Hệ phương trình trong Hồi quy đa biến khi số mẫu ít hơn số đặc trưng",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{X}\\mathbf{w} = \\mathbf{y}, \\quad N = 2 < d = 4",
      question: (
        <>
          Một mô hình tuyến tính <Tex>{"\\hat{y} = w_1 x_1 + w_2 x_2 + w_3 x_3 + w_4 x_4"}</Tex> chỉ được huấn luyện trên{" "}
          <Tex>{"N = 2"}</Tex> bệnh nhân độc lập tuyến tính. Hỏi không gian các bộ trọng số khớp tuyệt đối 100% tập
          Train (<Tex>{"\\mathbf{X}\\mathbf{w} = \\mathbf{y}"}</Tex>) có số chiều bằng bao nhiêu và vì sao dễ bị Overfitting?
        </>
      ),
      hint: <>Áp dụng công thức số biến tự do <Tex>{"d - \\operatorname{rank}(\\mathbf{X})"}</Tex>.</>,
      steps: [
        <>Ma trận <Tex>{"\\mathbf{X}"}</Tex> có cỡ <Tex>{"2 \\times 4"}</Tex> với 2 hàng độc lập nên <Tex>{"\\operatorname{rank}(\\mathbf{X}) = 2"}</Tex>.</>,
        <>Vì <Tex>{"\\operatorname{rank}(\\mathbf{X}) = 2"}</Tex> bằng số dòng nên hệ luôn có nghiệm với mọi <Tex>{"\\mathbf{y} \\in \\mathbb{R}^2"}</Tex>.</>,
        <>Số biến tự do là <Tex>{"4 - 2 = 2"}</Tex>: tồn tại cả một <strong>mặt phẳng 2 chiều</strong> các trọng số khớp lỗi bằng 0 trên Train nhưng dự đoán hỗn loạn trên bệnh nhân mới!</>,
      ],
      answer: <>Không gian nghiệm là đa tạp affine <strong>2 chiều</strong> (<Tex>{"4 - 2 = 2"}</Tex> biến tự do), cần thêm điều chuẩn Ridge/Lasso để chọn một nghiệm bền vững duy nhất.</>,
    },
  ],
  takeaways: [
    <>Hệ tuyến tính <Tex>{"\\mathbf{A}\\mathbf{x}=\\mathbf{b}"}</Tex> chỉ có đúng 3 kịch bản: 1 nghiệm duy nhất, vô số nghiệm, hoặc vô nghiệm.</>,
    <>Hệ có nghiệm khi và chỉ khi <Tex>{"\\operatorname{rank}(\\mathbf{A}) = \\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}])"}</Tex>; số biến tự do bằng <Tex>{"n - \\operatorname{rank}(\\mathbf{A})"}</Tex>.</>,
    <>Mọi nghiệm của hệ không thuần nhất đều có dạng <Tex>{"\\mathbf{x} = \\mathbf{x}_p + \\mathbf{x}_h"}</Tex> với <Tex>{"\\mathbf{x}_h \\in \\operatorname{Null}(\\mathbf{A})"}</Tex>.</>,
    <>Phân tích <Tex>{"\\mathbf{A} = \\mathbf{L}\\mathbf{U}"}</Tex> là cách chuẩn mực để giải hệ phương trình trên máy tính mà không cần tính <Tex>{"\\mathbf{A}^{-1}"}</Tex>.</>,
  ],
};

export default function Topic01Systems() {
  return <CompleteTopic data={data} />;
}
