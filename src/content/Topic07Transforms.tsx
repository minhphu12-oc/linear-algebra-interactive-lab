"use client";

import { useEffect, useRef, useState } from "react";
import { CompleteTopic, P, type TopicLessonData } from "@/components/lesson/Pedagogy";
import { LabButton, LabShell, Slider, Toggle } from "@/components/lab/LabShell";
import { Tex } from "@/components/math/Tex";
import type { TokenInfo } from "@/components/math/InteractiveFormula";
import { useLiveStore } from "@/components/math/LiveStore";
import { det2, fmtNum, mat2Mul, type Mat2 } from "@/lib/linalg";

const ACCENT = "var(--accent)";
const CORAL = "var(--coral)";
const GREEN = "var(--green)";
const PURPLE = "var(--purple)";

const tokens: Record<string, TokenInfo> = {
  T: {
    label: "Ánh xạ tuyến tính T",
    desc: "Biến đổi bảo toàn phép cộng và phép nhân vô hướng: đường thẳng vẫn thẳng, gốc tọa độ đứng yên.",
    color: ACCENT,
  },
  Te1: {
    label: "Ảnh T(e₁) — cột 1 của A",
    desc: "Nơi vector đơn vị trục hoành bị đưa tới. Vector màu xanh trong Lab.",
    live: "col1",
    color: ACCENT,
  },
  Te2: {
    label: "Ảnh T(e₂) — cột 2 của A",
    desc: "Nơi vector đơn vị trục tung bị đưa tới. Vector màu cam trong Lab.",
    live: "col2",
    color: CORAL,
  },
  det: {
    label: "Định thức det(A)",
    desc: "Hệ số phóng đại diện tích của mọi hình; bằng 0 thì T không đơn ánh cũng không toàn ánh (ℝ² → ℝ²).",
    live: "det",
    color: GREEN,
  },
  comp: {
    label: "Ma trận hợp A_S·A_T",
    desc: "Thực hiện T trước rồi S sau ⇒ ma trận của S∘T là A_S·A_T (ma trận tác động trước nằm bên PHẢI).",
    color: PURPLE,
  },
};

type Preset = { id: string; label: string; A: Mat2; note: string };

const PRESETS: Preset[] = [
  { id: "id", label: "Đơn vị I", A: [[1, 0], [0, 1]], note: "Không làm gì cả — mọi điểm đứng yên." },
  {
    id: "rot",
    label: "Quay 45°",
    A: [
      [Math.SQRT1_2, -Math.SQRT1_2],
      [Math.SQRT1_2, Math.SQRT1_2],
    ],
    note: "Ma trận trực giao, det = 1: bảo toàn độ dài, góc và diện tích.",
  },
  { id: "shear", label: "Trượt ngang", A: [[1, 1], [0, 1]], note: "det = 1: hình vuông thành hình bình hành nhưng diện tích không đổi." },
  { id: "refl", label: "Phản xạ Oy", A: [[-1, 0], [0, 1]], note: "det = −1: lật mặt gương, đảo chiều quay." },
  { id: "scale", label: "Co giãn", A: [[1.6, 0], [0, 0.6]], note: "Ma trận chéo: kéo dài trục x, nén trục y; det = 0.96." },
  { id: "proj", label: "Chiếu lên Ox", A: [[1, 0], [0, 0]], note: "det = 0: ép cả mặt phẳng xuống một đường — mất thông tin, không khả nghịch." },
];

function lerpMat(A: Mat2, B: Mat2, t: number): Mat2 {
  return [
    [A[0][0] + (B[0][0] - A[0][0]) * t, A[0][1] + (B[0][1] - A[0][1]) * t],
    [A[1][0] + (B[1][0] - A[1][0]) * t, A[1][1] + (B[1][1] - A[1][1]) * t],
  ];
}

function TransformLab() {
  const store = useLiveStore();
  const [target, setTarget] = useState<Mat2>([[1.3, 0.5], [0.2, 0.9]]);
  const [shown, setShown] = useState<Mat2>([[1.3, 0.5], [0.2, 0.9]]);
  const [compose, setCompose] = useState(false);
  const [showHouse, setShowHouse] = useState(true);
  const shownRef = useRef<Mat2>(shown);

  // Smooth animated interpolation toward the target matrix
  useEffect(() => {
    let raf = 0;
    const start = shownRef.current;
    const t0 = performance.now();
    const dur = 650;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const m = lerpMat(start, target, e);
      shownRef.current = m;
      setShown(m);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const ROT: Mat2 = PRESETS[1].A;
  const effective = compose ? mat2Mul(ROT, shown) : shown;
  const det = det2(effective);

  useEffect(() => {
    store.setValues({
      col1: `(${fmtNum(effective[0][0])}, ${fmtNum(effective[1][0])})`,
      col2: `(${fmtNum(effective[0][1])}, ${fmtNum(effective[1][1])})`,
      det: fmtNum(det, 2),
    });
  }, [store, effective, det]);

  const VB = 380;
  const O = 190;
  const K = 40;
  const map = (x: number, y: number) => {
    const X = effective[0][0] * x + effective[0][1] * y;
    const Y = effective[1][0] * x + effective[1][1] * y;
    return [O + X * K, O - Y * K] as const;
  };
  const lines = Array.from({ length: 11 }, (_, i) => i - 5);
  const house: [number, number][] = [
    [0, 0],
    [1.5, 0],
    [1.5, 1.2],
    [0.75, 2],
    [0, 1.2],
  ];
  const setEntry = (r: 0 | 1, c: 0 | 1, v: number) => {
    const m: Mat2 = [[...target[0]], [...target[1]]] as Mat2;
    m[r][c] = v;
    setTarget(m);
  };

  return (
    <LabShell
      code="LAB 07"
      title="Biến dạng Lưới Không gian x ↦ Ax & Hợp hai ánh xạ"
      badge={
        Math.abs(det) < 1e-3 ? (
          <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral">Suy biến · không khả nghịch</span>
        ) : det < 0 ? (
          <span className="rounded-full bg-purple/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple">Lật hướng (det &lt; 0)</span>
        ) : (
          <span className="rounded-full bg-green/12 px-2.5 py-0.5 text-[11px] font-semibold text-green">Song ánh (det ≠ 0)</span>
        )
      }
      hint="Bấm một phép biến đổi mẫu để xem lưới chuyển động mượt từ trạng thái cũ sang mới"
      toolbar={PRESETS.map((p) => (
        <LabButton key={p.id} onClick={() => setTarget(p.A)}>
          {p.label}
        </LabButton>
      ))}
      controls={
        <>
          <Slider label="a₁₁" value={target[0][0]} min={-2} max={2} onChange={(v) => setEntry(0, 0, v)} />
          <Slider label="a₁₂" value={target[0][1]} min={-2} max={2} onChange={(v) => setEntry(0, 1, v)} />
          <Slider label="a₂₁" value={target[1][0]} min={-2} max={2} onChange={(v) => setEntry(1, 0, v)} />
          <Slider label="a₂₂" value={target[1][1]} min={-2} max={2} onChange={(v) => setEntry(1, 1, v)} />
          <div className="space-y-2 px-2 pt-1">
            <Toggle label="Hình ngôi nhà mẫu" checked={showHouse} onChange={setShowHouse} />
            <Toggle label={<>Ghép thêm Quay 45° sau (R·A)</>} checked={compose} onChange={setCompose} />
          </div>
        </>
      }
      stats={[
        { label: "T(e₁) = cột 1", value: `(${fmtNum(effective[0][0])}, ${fmtNum(effective[1][0])})`, tok: "Te1", color: ACCENT },
        { label: "T(e₂) = cột 2", value: `(${fmtNum(effective[0][1])}, ${fmtNum(effective[1][1])})`, tok: "Te2", color: CORAL },
        { label: "det(A)", value: fmtNum(det, 2), tok: "det", color: GREEN },
        { label: "Đơn ánh / Toàn ánh", value: Math.abs(det) < 1e-3 ? "Không / Không" : "Có / Có" },
      ]}
    >
      <svg viewBox={`0 0 ${VB} ${VB}`} className="block aspect-square w-full select-none">
        {/* faint original grid */}
        {lines.map((k) => (
          <g key={`o${k}`}>
            <line x1={O + k * K} y1={10} x2={O + k * K} y2={VB - 10} stroke="var(--line)" strokeWidth={0.6} />
            <line x1={10} y1={O - k * K} x2={VB - 10} y2={O - k * K} stroke="var(--line)" strokeWidth={0.6} />
          </g>
        ))}
        {/* transformed grid */}
        {lines.map((k) => {
          const [a1, b1] = map(k, -5);
          const [a2, b2] = map(k, 5);
          const [c1, d1] = map(-5, k);
          const [c2, d2] = map(5, k);
          return (
            <g key={`t${k}`}>
              <line x1={a1} y1={b1} x2={a2} y2={b2} stroke="var(--coral)" strokeOpacity={k === 0 ? 0.7 : 0.22} strokeWidth={k === 0 ? 1.4 : 0.9} />
              <line x1={c1} y1={d1} x2={c2} y2={d2} stroke="var(--accent)" strokeOpacity={k === 0 ? 0.7 : 0.22} strokeWidth={k === 0 ? 1.4 : 0.9} />
            </g>
          );
        })}

        {/* unit square image */}
        {(() => {
          const p = [map(0, 0), map(1, 0), map(1, 1), map(0, 1)];
          return (
            <polygon
              points={p.map(([x, y]) => `${x},${y}`).join(" ")}
              fill={det >= 0 ? "var(--green)" : "var(--purple)"}
              fillOpacity={0.16}
              stroke={det >= 0 ? "var(--green)" : "var(--purple)"}
              strokeWidth={1.2}
            />
          );
        })()}

        {showHouse && (
          <polygon
            points={house.map(([x, y]) => map(x - 2.6, y - 2.6).join(",")).join(" ")}
            fill="var(--amber)"
            fillOpacity={0.22}
            stroke="var(--amber)"
            strokeWidth={1.5}
          />
        )}

        {/* basis images */}
        {(() => {
          const [ox, oy] = map(0, 0);
          const [e1x, e1y] = map(1, 0);
          const [e2x, e2y] = map(0, 1);
          return (
            <g>
              <line x1={ox} y1={oy} x2={e1x} y2={e1y} stroke="var(--accent)" strokeWidth={3} />
              <circle cx={e1x} cy={e1y} r={5} fill="var(--accent)" />
              <text x={e1x + 7} y={e1y + 4} className="fill-accent font-mono text-[11px] font-semibold">T(e₁)</text>
              <line x1={ox} y1={oy} x2={e2x} y2={e2y} stroke="var(--coral)" strokeWidth={3} />
              <circle cx={e2x} cy={e2y} r={5} fill="var(--coral)" />
              <text x={e2x + 7} y={e2y - 5} className="fill-coral font-mono text-[11px] font-semibold">T(e₂)</text>
            </g>
          );
        })()}
      </svg>
    </LabShell>
  );
}

const data: TopicLessonData = {
  slug: "bien-doi-tuyen-tinh",
  intuition: (
    <>
      <P>
        Một <strong>biến đổi tuyến tính</strong> <Tex>{"T:\\mathbb{R}^n \\to \\mathbb{R}^m"}</Tex> là cách bóp méo không
        gian sao cho <em>các đường lưới vẫn thẳng, song song và cách đều</em>, còn gốc tọa độ đứng yên. Điều kỳ diệu: chỉ
        cần biết <Tex>{"T"}</Tex> đưa các vector cơ sở <Tex>{"\\mathbf{e}_1, \\dots, \\mathbf{e}_n"}</Tex> đi đâu, ta biết
        <Tex>{"T"}</Tex> làm gì với <strong>mọi</strong> vector.
      </P>
      <P>
        Ghi các ảnh <Tex>{"T(\\mathbf{e}_j)"}</Tex> thành cột, ta được ma trận chuẩn <Tex>{"\\mathbf{A}"}</Tex> với{" "}
        <Tex>{"T(\\mathbf{x}) = \\mathbf{A}\\mathbf{x}"}</Tex>. Mỗi ma trận là một phép biến đổi, và mỗi phép biến đổi tuyến
        tính (hữu hạn chiều) là một ma trận.
      </P>
    </>
  ),
  subtopics: [
    {
      title: "Ma trận chuẩn: cột j = T(eⱼ)",
      tex: "\\mathbf{A} = [\\,T(\\mathbf{e}_1)\\;\\cdots\\;T(\\mathbf{e}_n)\\,]",
      body: "Vì x = x₁e₁ + … + xₙeₙ nên T(x) = x₁T(e₁) + … + xₙT(eₙ) — đúng bằng tổ hợp các cột của A với hệ số là tọa độ của x.",
    },
    {
      title: "Đơn ánh (Injective) ⇔ Null(A) = {0}",
      tex: "T(\\mathbf{u}) = T(\\mathbf{v}) \\implies \\mathbf{u} = \\mathbf{v} \\iff \\text{các cột độc lập}",
      body: "Không có hai đầu vào khác nhau cùng rơi vào một đầu ra. Với ma trận m×n cần n pivot, nên bắt buộc n ≤ m.",
    },
    {
      title: "Toàn ánh (Onto) ⇔ Col(A) = ℝᵐ",
      tex: "\\forall\\mathbf{b}\\in\\mathbb{R}^m,\\;\\exists\\mathbf{x}: \\mathbf{A}\\mathbf{x}=\\mathbf{b} \\iff \\operatorname{rank}(\\mathbf{A}) = m",
      body: "Mọi đầu ra đều với tới được. Cần m pivot, nên bắt buộc m ≤ n. Ma trận vuông: đơn ánh ⇔ toàn ánh ⇔ det ≠ 0.",
    },
    {
      title: "Biến đổi affine & tọa độ thuần nhất",
      tex: "\\begin{bmatrix}\\mathbf{y}\\\\1\\end{bmatrix} = \\begin{bmatrix}\\mathbf{A} & \\mathbf{t}\\\\ \\mathbf{0}^T & 1\\end{bmatrix}\\begin{bmatrix}\\mathbf{x}\\\\1\\end{bmatrix}",
      body: "Phép tịnh tiến x ↦ x + t KHÔNG tuyến tính (T(0) ≠ 0). Đồ họa máy tính thêm 1 tọa độ để biến mọi phép affine thành một phép nhân ma trận duy nhất.",
    },
  ],
  formulas: [
    {
      title: "Tính tuyến tính & Ma trận chuẩn",
      caption: "Rê chuột lên T(e₁), T(e₂) để thấy chúng là hai cột của A trong Lab 07",
      tex: "\\tok{T}{T}(\\alpha\\mathbf{u}+\\beta\\mathbf{v}) = \\alpha T(\\mathbf{u}) + \\beta T(\\mathbf{v}), \\qquad \\mathbf{A} = [\\,\\tok{Te1}{T(\\mathbf{e}_1)}\\;\\;\\tok{Te2}{T(\\mathbf{e}_2)}\\,]",
      tokens,
      why: [
        {
          question: <>Tại sao chỉ cần biết ảnh của các vector cơ sở là xác định được toàn bộ T?</>,
          answer: (
            <>
              Mọi <Tex>{"\\mathbf{x}"}</Tex> đều viết duy nhất được thành <Tex>{"x_1\\mathbf{e}_1 + x_2\\mathbf{e}_2"}</Tex>. Nhờ
              tính tuyến tính, <Tex>{"T(\\mathbf{x}) = x_1T(\\mathbf{e}_1) + x_2T(\\mathbf{e}_2)"}</Tex> — không còn chút tự do
              nào khác. Đó cũng là lý do lưới biến dạng trong Lab luôn được dựng chỉ từ hai mũi tên xanh và cam.
            </>
          ),
        },
        {
          question: <>Tại sao mọi ánh xạ tuyến tính đều phải giữ gốc tọa độ?</>,
          answer: (
            <>
              <Tex>{"T(\\mathbf{0}) = T(0\\cdot\\mathbf{x}) = 0\\cdot T(\\mathbf{x}) = \\mathbf{0}"}</Tex>. Đây là phép thử nhanh
              nhất: <Tex>{"T(x,y) = (2x+1,\\, y)"}</Tex> cho <Tex>{"T(0,0)=(1,0)\\ne\\mathbf{0}"}</Tex> nên không tuyến tính.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Tìm ma trận",
          title: "Ma trận của phép quay góc θ",
          scenario: <>Tìm ma trận chuẩn của phép quay ngược chiều kim đồng hồ góc <Tex>{"\\theta"}</Tex> quanh gốc.</>,
          steps: [
            <>Quay <Tex>{"\\mathbf{e}_1 = (1,0)"}</Tex> góc <Tex>{"\\theta"}</Tex> được <Tex>{"(\\cos\\theta, \\sin\\theta)"}</Tex>.</>,
            <>Quay <Tex>{"\\mathbf{e}_2 = (0,1)"}</Tex> góc <Tex>{"\\theta"}</Tex> được <Tex>{"(-\\sin\\theta, \\cos\\theta)"}</Tex>.</>,
            <>Xếp thành cột: <Tex>{"\\mathbf{R}_\\theta = \\begin{bmatrix}\\cos\\theta & -\\sin\\theta\\\\ \\sin\\theta & \\cos\\theta\\end{bmatrix}"}</Tex>.</>,
          ],
          result: <><Tex>{"\\det\\mathbf{R}_\\theta = \\cos^2\\theta + \\sin^2\\theta = 1"}</Tex>: phép quay bảo toàn diện tích và hướng.</>,
        },
        {
          tag: "Kiểm tra tuyến tính",
          title: "T(x, y) = (x + y, xy) có tuyến tính không?",
          scenario: <>Xét <Tex>{"T(x,y) = (x+y,\\; xy)"}</Tex>.</>,
          steps: [
            <><Tex>{"T(0,0) = (0,0)"}</Tex> — vượt qua phép thử gốc tọa độ, chưa kết luận được.</>,
            <>Thử co giãn: <Tex>{"T(2\\cdot(1,1)) = T(2,2) = (4, 4)"}</Tex>, nhưng <Tex>{"2T(1,1) = 2(2,1) = (4,2)"}</Tex>.</>,
          ],
          result: <>Không tuyến tính vì thành phần <Tex>{"xy"}</Tex> là bậc hai. Giữ gốc là điều kiện cần, chưa đủ.</>,
        },
      ],
    },
    {
      title: "Hợp ánh xạ, Định thức & Khả nghịch",
      caption: "Bật “Ghép thêm Quay 45°” trong Lab để thấy ma trận R·A",
      tex: "(S\\circ T)(\\mathbf{x}) = \\tok{comp}{\\mathbf{A}_S\\mathbf{A}_T}\\,\\mathbf{x}, \\qquad \\det(\\mathbf{A}_S\\mathbf{A}_T) = \\det\\mathbf{A}_S\\cdot\\tok{det}{\\det\\mathbf{A}_T}",
      tokens,
      why: [
        {
          question: <>Tại sao ma trận của phép thực hiện trước lại đứng bên phải?</>,
          answer: (
            <>
              Vì vector cột được nhân từ trái sang: <Tex>{"(\\mathbf{A}_S\\mathbf{A}_T)\\mathbf{x} = \\mathbf{A}_S(\\mathbf{A}_T\\mathbf{x})"}</Tex> —{" "}
              <Tex>{"\\mathbf{A}_T"}</Tex> chạm vào <Tex>{"\\mathbf{x}"}</Tex> trước. Giống cách viết hàm hợp <Tex>{"f(g(x))"}</Tex>:
              hàm trong cùng tác động trước.
            </>
          ),
        },
      ],
      examples: [
        {
          tag: "Không giao hoán",
          title: "Quay 90° rồi phản xạ khác với phản xạ rồi quay",
          scenario: <><Tex>{"\\mathbf{R} = \\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}"}</Tex> (quay 90°), <Tex>{"\\mathbf{F} = \\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}"}</Tex> (phản xạ Ox).</>,
          steps: [
            <>Quay trước, phản xạ sau: <Tex>{"\\mathbf{F}\\mathbf{R} = \\begin{bmatrix}0&-1\\\\-1&0\\end{bmatrix}"}</Tex> (phản xạ qua <Tex>{"y=-x"}</Tex>).</>,
            <>Phản xạ trước, quay sau: <Tex>{"\\mathbf{R}\\mathbf{F} = \\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}"}</Tex> (phản xạ qua <Tex>{"y=x"}</Tex>).</>,
          ],
          result: <><Tex>{"\\mathbf{F}\\mathbf{R} \\ne \\mathbf{R}\\mathbf{F}"}</Tex>, dù cả hai đều có định thức <Tex>{"-1"}</Tex>.</>,
        },
        {
          tag: "Đơn ánh / Toàn ánh",
          title: "Phân loại T: ℝ³ → ℝ² cho bởi ma trận 2×3",
          scenario: <><Tex>{"\\mathbf{A} = \\begin{bmatrix}1&0&2\\\\0&1&-1\\end{bmatrix}"}</Tex>.</>,
          steps: [
            <>Có 2 pivot = số dòng <Tex>{"m=2"}</Tex> ⇒ <Tex>{"\\operatorname{Col}(\\mathbf{A}) = \\mathbb{R}^2"}</Tex>: <strong>toàn ánh</strong>.</>,
            <>Nhưng <Tex>{"n - r = 3 - 2 = 1"}</Tex> biến tự do ⇒ <Tex>{"\\operatorname{Null}(\\mathbf{A}) = \\operatorname{Span}\\{(-2,1,1)\\}"}</Tex>: <strong>không đơn ánh</strong>.</>,
          ],
          result: <>Ánh xạ từ không gian lớn xuống không gian nhỏ không bao giờ đơn ánh được (rank–nullity).</>,
        },
      ],
    },
  ],
  lab: <TransformLab />,
  experiments: [
    <>Bấm lần lượt <strong>Quay 45° → Trượt ngang → Phản xạ Oy</strong>: lưới chuyển động mượt, ô vuông đơn vị đổi màu tím khi det âm.</>,
    <>Bấm <strong>Chiếu lên Ox</strong>: cả lưới sụp xuống một đường, ngôi nhà bẹp dí — đây là lý do det = 0 nghĩa là không thể hoàn tác.</>,
    <>Chọn <strong>Trượt ngang</strong> rồi bật <strong>Ghép thêm Quay 45°</strong>, sau đó đổi sang <strong>Quay 45°</strong> làm A: so sánh hai thứ tự ghép.</>,
    <>Kéo <Tex>{"a_{12}"}</Tex> và <Tex>{"a_{22}"}</Tex> cho cột 2 song song cột 1 để tự tìm ra ma trận suy biến.</>,
  ],
  mlApplications: [
    {
      domain: "Thị giác máy tính",
      title: "Data Augmentation bằng ma trận affine",
      formulaTex: "\\mathbf{x}' = \\mathbf{R}_\\theta\\mathbf{S}\\mathbf{x} + \\mathbf{t}",
      description: "Thư viện như torchvision tạo ảnh huấn luyện mới bằng cách nhân tọa độ pixel với ma trận quay, co giãn, trượt — giúp mô hình bền vững với góc chụp.",
    },
    {
      domain: "Deep Learning",
      title: "Tầng Linear chính là biến đổi tuyến tính",
      formulaTex: "\\mathbf{h} = \\sigma(\\mathbf{W}\\mathbf{x} + \\mathbf{b})",
      description: "Wx bóp méo không gian đặc trưng, b tịnh tiến, còn hàm kích hoạt σ bẻ cong để các lớp dữ liệu vốn đan xen trở nên tách được bằng một siêu phẳng.",
    },
    {
      domain: "Mạng không gian",
      title: "Spatial Transformer Networks",
      formulaTex: "\\begin{bmatrix}x_s\\\\y_s\\end{bmatrix} = \\boldsymbol{\\Theta}\\begin{bmatrix}x_t\\\\y_t\\\\1\\end{bmatrix}",
      description: "Một mạng con tự học ma trận affine Θ (2×3) để căn thẳng chữ số hoặc khuôn mặt trước khi đưa vào bộ phân loại.",
    },
  ],
  exercises: [
    {
      title: "Tìm ma trận chuẩn từ ảnh của cơ sở",
      level: "Cơ bản",
      formulaTex: "T(\\mathbf{e}_1), T(\\mathbf{e}_2)",
      question: <>Biết <Tex>{"T(1,0) = (2, 1)"}</Tex> và <Tex>{"T(0,1) = (-1, 3)"}</Tex>. Tìm ma trận của <Tex>{"T"}</Tex> và tính <Tex>{"T(3, -2)"}</Tex>.</>,
      hint: <>Hai ảnh chính là hai cột.</>,
      steps: [
        <><Tex>{"\\mathbf{A} = \\begin{bmatrix}2 & -1\\\\ 1 & 3\\end{bmatrix}"}</Tex>.</>,
        <><Tex>{"T(3,-2) = 3(2,1) - 2(-1,3) = (8, -3)"}</Tex>.</>,
      ],
      answer: <><Tex>{"T(3,-2) = (8,-3)"}</Tex>.</>,
    },
    {
      title: "Ma trận phản xạ qua đường y = x",
      level: "Vận dụng",
      question: <>Tìm ma trận của phép phản xạ qua đường <Tex>{"y = x"}</Tex>, tính định thức và giải thích ý nghĩa dấu.</>,
      hint: <>Phản xạ qua <Tex>{"y=x"}</Tex> đổi chỗ hai tọa độ.</>,
      steps: [
        <><Tex>{"\\mathbf{e}_1 = (1,0) \\mapsto (0,1)"}</Tex> và <Tex>{"\\mathbf{e}_2 = (0,1) \\mapsto (1,0)"}</Tex>.</>,
        <>Ma trận <Tex>{"\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}"}</Tex>, định thức <Tex>{"-1"}</Tex>.</>,
      ],
      answer: <>Diện tích giữ nguyên (|det| = 1) nhưng hướng bị lật (det &lt; 0).</>,
    },
    {
      title: "Ma trận phép chiếu vuông góc lên đường thẳng",
      level: "Nâng cao",
      formulaTex: "\\mathbf{P} = \\mathbf{u}\\mathbf{u}^T",
      question: <>Tìm ma trận chiếu vuông góc lên đường thẳng qua gốc theo hướng <Tex>{"\\mathbf{u} = (\\cos\\theta, \\sin\\theta)"}</Tex>. Chứng minh <Tex>{"\\mathbf{P}"}</Tex> không khả nghịch.</>,
      hint: <>Hình chiếu của <Tex>{"\\mathbf{x}"}</Tex> là <Tex>{"(\\mathbf{u}^T\\mathbf{x})\\mathbf{u}"}</Tex>.</>,
      steps: [
        <><Tex>{"\\operatorname{proj}(\\mathbf{x}) = \\mathbf{u}(\\mathbf{u}^T\\mathbf{x}) = (\\mathbf{u}\\mathbf{u}^T)\\mathbf{x}"}</Tex>.</>,
        <><Tex>{"\\mathbf{P} = \\begin{bmatrix}\\cos^2\\theta & \\cos\\theta\\sin\\theta\\\\ \\cos\\theta\\sin\\theta & \\sin^2\\theta\\end{bmatrix}"}</Tex>.</>,
        <><Tex>{"\\det\\mathbf{P} = \\cos^2\\theta\\sin^2\\theta - \\cos^2\\theta\\sin^2\\theta = 0"}</Tex>.</>,
      ],
      answer: <><Tex>{"\\mathbf{P}=\\mathbf{u}\\mathbf{u}^T"}</Tex> có hạng 1, định thức 0 — mọi điểm trên đường vuông góc bị dồn về gốc.</>,
    },
    {
      title: "Vì sao mạng neural không có hàm kích hoạt lại vô dụng?",
      level: "Ứng dụng ML",
      formulaTex: "\\mathbf{W}_3\\mathbf{W}_2\\mathbf{W}_1\\mathbf{x}",
      question: <>Một mạng 3 tầng không có hàm kích hoạt tính <Tex>{"\\mathbf{y} = \\mathbf{W}_3\\mathbf{W}_2\\mathbf{W}_1\\mathbf{x}"}</Tex>. Chứng minh nó chỉ tương đương một tầng tuyến tính duy nhất.</>,
      hint: <>Hợp các ánh xạ tuyến tính là tuyến tính.</>,
      steps: [
        <>Đặt <Tex>{"\\mathbf{W} = \\mathbf{W}_3\\mathbf{W}_2\\mathbf{W}_1"}</Tex> (tính kết hợp của phép nhân ma trận).</>,
        <>Khi đó <Tex>{"\\mathbf{y} = \\mathbf{W}\\mathbf{x}"}</Tex> — vẫn chỉ là một biến đổi tuyến tính, không thể học biên quyết định cong như XOR.</>,
      ],
      answer: <>Độ sâu vô nghĩa nếu thiếu phi tuyến; hàm kích hoạt (ReLU, tanh…) là thứ phá vỡ tính tuyến tính.</>,
    },
  ],
  takeaways: [
    <>Ánh xạ tuyến tính được xác định hoàn toàn bởi ảnh của cơ sở; cột j của ma trận chuẩn là <Tex>{"T(\\mathbf{e}_j)"}</Tex>.</>,
    <>Đơn ánh ⇔ <Tex>{"\\operatorname{Null}(\\mathbf{A}) = \\{\\mathbf{0}\\}"}</Tex>; toàn ánh ⇔ <Tex>{"\\operatorname{Col}(\\mathbf{A}) = \\mathbb{R}^m"}</Tex>.</>,
    <>Hợp ánh xạ ứng với tích ma trận, ma trận tác động trước đứng bên phải.</>,
  ],
};

export default function Topic07Transforms() {
  return <CompleteTopic data={data} />;
}
