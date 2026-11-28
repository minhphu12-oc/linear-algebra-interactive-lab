/**
 * Pure TypeScript Linear Algebra Engine powering all 9 Interactive Labs:
 * 01. Gauss-Jordan RREF Stepper + 2D Line Intersection Solver
 * 02. Matrix Multiplication, Determinant & [A | I] -> [I | A^-1] Stepper
 * 03. Euclidean Dot Product, Lp Norms, Angle, Cosine Similarity & Projection
 * 04. Span, Linear Independence & Basis Coordinate Solver [b]_B
 * 05. Rank-Nullity & Four Fundamental Subspaces Orthogonal Decomposition
 * 06. Gram-Schmidt Orthonormalization, QR & Least Squares Projection
 * 07. 2D Linear Transformations & Matrix Composition
 * 08. Eigenvalues, Eigenvectors, Diagonalization & Markov Power Iteration A^k x0
 * 09. Quadratic Forms, Definiteness, Exact 2x2 SVD & Low-Rank Matrix Compression
 */

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Mat2 = [[number, number], [number, number]];
export type Matrix = number[][];

export function fmtNum(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return n > 0 ? "∞" : n < 0 ? "−∞" : "—";
  const z = Math.abs(n) < 1e-9 ? 0 : n;
  if (Number.isInteger(z)) return String(z).replace("-", "−");
  return z
    .toFixed(digits)
    .replace(/\.?0+$/, "")
    .replace("-", "−");
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/* ---------------- 01. Gauss-Jordan RREF Stepper ---------------- */

export type RrefStep = {
  matrix: Matrix;
  pivotRow: number | null;
  pivotCol: number | null;
  changedRows: number[];
  action: string;
};

export type RrefTrace = {
  steps: RrefStep[];
  pivots: { row: number; col: number }[];
  rankA: number;
  rankAug: number;
  numVars: number;
  status: "unique" | "infinite" | "inconsistent";
};

export function traceGaussJordan(source: Matrix, augmented = true): RrefTrace {
  const rows = source.length;
  const cols = source[0]?.length ?? 0;
  const numVars = augmented ? Math.max(0, cols - 1) : cols;
  const a = source.map((r) => [...r]);

  const steps: RrefStep[] = [
    {
      matrix: a.map((r) => [...r]),
      pivotRow: null,
      pivotCol: null,
      changedRows: [],
      action: "Ma trận xuất phát ban đầu",
    },
  ];

  const pivots: { row: number; col: number }[] = [];
  let lead = 0;

  for (let r = 0; r < rows && lead < cols; r++) {
    let i = r;
    while (i < rows && Math.abs(a[i][lead]) < 1e-9) i++;
    if (i === rows) {
      lead++;
      r--;
      continue;
    }

    if (i !== r) {
      [a[i], a[r]] = [a[r], a[i]];
      steps.push({
        matrix: a.map((row) => row.map((v) => (Math.abs(v) < 1e-9 ? 0 : v))),
        pivotRow: r,
        pivotCol: lead,
        changedRows: [r, i],
        action: `Hoán vị hai dòng: R${i + 1} ↔ R${r + 1}`,
      });
    }

    const piv = a[r][lead];
    if (Math.abs(piv - 1) > 1e-9) {
      a[r] = a[r].map((v) => v / piv);
      steps.push({
        matrix: a.map((row) => row.map((v) => (Math.abs(v) < 1e-9 ? 0 : v))),
        pivotRow: r,
        pivotCol: lead,
        changedRows: [r],
        action: `Chuẩn hóa chốt (pivot): R${r + 1} ← R${r + 1} ÷ (${fmtNum(piv)})`,
      });
    }

    const ops: string[] = [];
    const touched: number[] = [];
    for (let j = 0; j < rows; j++) {
      if (j === r) continue;
      const factor = a[j][lead];
      if (Math.abs(factor) > 1e-9) {
        ops.push(`R${j + 1} ← R${j + 1} − (${fmtNum(factor)})·R${r + 1}`);
        touched.push(j);
        a[j] = a[j].map((v, k) => v - factor * a[r][k]);
      }
    }

    pivots.push({ row: r, col: lead });
    if (ops.length > 0) {
      steps.push({
        matrix: a.map((row) => row.map((v) => (Math.abs(v) < 1e-9 ? 0 : v))),
        pivotRow: r,
        pivotCol: lead,
        changedRows: touched,
        action: ops.join("  ·  "),
      });
    }
    lead++;
  }

  const rankAug = pivots.length;
  const rankA = augmented ? pivots.filter((p) => p.col < numVars).length : rankAug;

  let status: "unique" | "infinite" | "inconsistent" = "unique";
  if (augmented && rankA < rankAug) {
    status = "inconsistent";
  } else if (rankA < numVars) {
    status = "infinite";
  }

  return { steps, pivots, rankA, rankAug, numVars, status };
}

/* ---------------- 02. 2x2 Matrices, Determinant & Inverse ---------------- */

export function mat2Mul(A: Mat2, B: Mat2): Mat2 {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ];
}

export function mat2Vec(A: Mat2, v: Vec2): Vec2 {
  return [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
}

export function det2(A: Mat2): number {
  return A[0][0] * A[1][1] - A[0][1] * A[1][0];
}

export function trace2(A: Mat2): number {
  return A[0][0] + A[1][1];
}

export function inv2(A: Mat2, eps = 1e-9): Mat2 | null {
  const d = det2(A);
  if (Math.abs(d) < eps) return null;
  return [
    [A[1][1] / d, -A[0][1] / d],
    [-A[1][0] / d, A[0][0] / d],
  ];
}

/* ---------------- 03. Euclidean Vectors, Norms, Cosine & Projection ---------------- */

export function dotVec(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) s += a[i] * b[i];
  return s;
}

export function lpNorm(v: number[], p: 1 | 2 | "inf"): number {
  if (p === 1) return v.reduce((s, x) => s + Math.abs(x), 0);
  if (p === "inf") return v.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  return Math.sqrt(dotVec(v, v));
}

export function vectorGeometry2D(u: Vec2, v: Vec2) {
  const dot = u[0] * v[0] + u[1] * v[1];
  const normU = Math.hypot(u[0], u[1]);
  const normV = Math.hypot(v[0], v[1]);
  const cosTheta = normU > 1e-9 && normV > 1e-9 ? clamp(dot / (normU * normV), -1, 1) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  const vSq = v[0] * v[0] + v[1] * v[1];
  const scaleProj = vSq > 1e-9 ? dot / vSq : 0;
  const proj: Vec2 = [scaleProj * v[0], scaleProj * v[1]];
  const residual: Vec2 = [u[0] - proj[0], u[1] - proj[1]];
  const distL2 = Math.hypot(u[0] - v[0], u[1] - v[1]);
  return { dot, normU, normV, cosTheta, angleDeg, scaleProj, proj, residual, distL2 };
}

/* ---------------- 04. Span, Independence & Basis Coordinates ---------------- */

export function solveBasisCoords2D(v1: Vec2, v2: Vec2, b: Vec2, eps = 1e-7): {
  independent: boolean;
  det: number;
  coords: Vec2 | null;
  inSpan: boolean;
} {
  const A: Mat2 = [
    [v1[0], v2[0]],
    [v1[1], v2[1]],
  ];
  const d = det2(A);
  if (Math.abs(d) >= eps) {
    const c1 = (b[0] * v2[1] - b[1] * v2[0]) / d;
    const c2 = (v1[0] * b[1] - v1[1] * b[0]) / d;
    return { independent: true, det: d, coords: [c1, c2], inSpan: true };
  }
  // Collinear: check if b is parallel to the non-zero generator
  const ref = Math.hypot(v1[0], v1[1]) >= Math.hypot(v2[0], v2[1]) ? v1 : v2;
  const refSq = ref[0] * ref[0] + ref[1] * ref[1];
  if (refSq < eps) {
    const isZero = Math.hypot(b[0], b[1]) < eps;
    return { independent: false, det: 0, coords: isZero ? [0, 0] : null, inSpan: isZero };
  }
  const cross = ref[0] * b[1] - ref[1] * b[0];
  if (Math.abs(cross) > 1e-3 * Math.sqrt(refSq)) {
    return { independent: false, det: 0, coords: null, inSpan: false };
  }
  const t = (b[0] * ref[0] + b[1] * ref[1]) / refSq;
  const coords: Vec2 = ref === v1 ? [t, 0] : [0, t];
  return { independent: false, det: 0, coords, inSpan: true };
}

/* ---------------- 05. Four Fundamental Subspaces (2x2 Orthogonal Split) ---------------- */

export function decomposeFourSubspaces2D(A: Mat2, x: Vec2, eps = 1e-7) {
  const d = det2(A);
  const frobSq = A[0][0] ** 2 + A[0][1] ** 2 + A[1][0] ** 2 + A[1][1] ** 2;
  if (frobSq < eps) {
    return {
      rank: 0,
      nullity: 2,
      xRow: [0, 0] as Vec2,
      xNull: x,
      Ax: [0, 0] as Vec2,
      rowDir: null as Vec2 | null,
      nullDir: null as Vec2 | null,
      colDir: null as Vec2 | null,
    };
  }
  if (Math.abs(d) >= 1e-5) {
    return {
      rank: 2,
      nullity: 0,
      xRow: x,
      xNull: [0, 0] as Vec2,
      Ax: mat2Vec(A, x),
      rowDir: null as Vec2 | null,
      nullDir: null as Vec2 | null,
      colDir: null as Vec2 | null,
    };
  }
  // Rank 1: pick dominant row for Row(A), Null(A) is perpendicular to Row(A)
  const r1Len = Math.hypot(A[0][0], A[0][1]);
  const r2Len = Math.hypot(A[1][0], A[1][1]);
  const rRaw: Vec2 = r1Len >= r2Len ? [A[0][0], A[0][1]] : [A[1][0], A[1][1]];
  const rLen = Math.hypot(rRaw[0], rRaw[1]);
  const rowDir: Vec2 = [rRaw[0] / rLen, rRaw[1] / rLen];
  const nullDir: Vec2 = [-rowDir[1], rowDir[0]];

  const c1Len = Math.hypot(A[0][0], A[1][0]);
  const c2Len = Math.hypot(A[0][1], A[1][1]);
  const cRaw: Vec2 = c1Len >= c2Len ? [A[0][0], A[1][0]] : [A[0][1], A[1][1]];
  const cLen = Math.hypot(cRaw[0], cRaw[1]);
  const colDir: Vec2 = [cRaw[0] / cLen, cRaw[1] / cLen];

  const xrCoeff = x[0] * rowDir[0] + x[1] * rowDir[1];
  const xnCoeff = x[0] * nullDir[0] + x[1] * nullDir[1];
  const xRow: Vec2 = [xrCoeff * rowDir[0], xrCoeff * rowDir[1]];
  const xNull: Vec2 = [xnCoeff * nullDir[0], xnCoeff * nullDir[1]];

  return {
    rank: 1,
    nullity: 1,
    xRow,
    xNull,
    Ax: mat2Vec(A, x),
    rowDir,
    nullDir,
    colDir,
  };
}

/* ---------------- 06. Gram-Schmidt QR & Least Squares ---------------- */

export function gramSchmidt2D(a1: Vec2, a2: Vec2, eps = 1e-8) {
  const r11 = Math.hypot(a1[0], a1[1]);
  const q1: Vec2 = r11 > eps ? [a1[0] / r11, a1[1] / r11] : [1, 0];
  const r12 = a2[0] * q1[0] + a2[1] * q1[1];
  const projA2: Vec2 = [r12 * q1[0], r12 * q1[1]];
  const u2: Vec2 = [a2[0] - projA2[0], a2[1] - projA2[1]];
  const r22 = Math.hypot(u2[0], u2[1]);
  const q2: Vec2 = r22 > eps ? [u2[0] / r22, u2[1] / r22] : [-q1[1], q1[0]];
  return {
    q1,
    q2,
    projA2,
    u2,
    R: [
      [r11, r12],
      [0, r22],
    ] as Mat2,
    independent: r11 > eps && r22 > eps,
  };
}

export function leastSquaresLine(points: Vec2[]): {
  w0: number;
  w1: number;
  residualNorm: number;
} | null {
  if (points.length < 2) return null;
  let n = 0;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const [x, y] of points) {
    n++;
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }
  const det = n * sxx - sx * sx;
  if (Math.abs(det) < 1e-9) return null;
  const w0 = (sxx * sy - sx * sxy) / det;
  const w1 = (n * sxy - sx * sy) / det;
  let errSq = 0;
  for (const [x, y] of points) {
    const e = y - (w0 + w1 * x);
    errSq += e * e;
  }
  return { w0, w1, residualNorm: Math.sqrt(errSq) };
}

/* ---------------- 08. Eigenvalues, Eigenvectors & Markov Power ---------------- */

export type Eigen2Info = {
  trace: number;
  det: number;
  discriminant: number;
  real: boolean;
  eigenvalues: [number, number] | null;
  eigenvectors: Vec2[];
};

export function eigen2x2(A: Mat2, eps = 1e-8): Eigen2Info {
  const tr = trace2(A);
  const dt = det2(A);
  const disc = tr * tr - 4 * dt;
  if (disc < -eps) {
    return { trace: tr, det: dt, discriminant: disc, real: false, eigenvalues: null, eigenvectors: [] };
  }
  const s = Math.sqrt(Math.max(0, disc));
  const l1 = 0.5 * (tr + s);
  const l2 = 0.5 * (tr - s);

  const vecFor = (lam: number): Vec2 => {
    const r1: Vec2 = [A[0][0] - lam, A[0][1]];
    const r2: Vec2 = [A[1][0], A[1][1] - lam];
    const row = Math.hypot(r1[0], r1[1]) >= Math.hypot(r2[0], r2[1]) ? r1 : r2;
    const len = Math.hypot(row[0], row[1]);
    if (len < eps) return [1, 0];
    let ux = -row[1] / len;
    let uy = row[0] / len;
    if (ux < -1e-6 || (Math.abs(ux) <= 1e-6 && uy < 0)) {
      ux = -ux;
      uy = -uy;
    }
    return [ux, uy];
  };

  if (Math.abs(l1 - l2) < 1e-5) {
    const isScalar = Math.abs(A[0][1]) < eps && Math.abs(A[1][0]) < eps && Math.abs(A[0][0] - A[1][1]) < eps;
    return {
      trace: tr,
      det: dt,
      discriminant: 0,
      real: true,
      eigenvalues: [l1, l1],
      eigenvectors: isScalar ? [[1, 0], [0, 1]] : [vecFor(l1)],
    };
  }

  return {
    trace: tr,
    det: dt,
    discriminant: disc,
    real: true,
    eigenvalues: [l1, l2],
    eigenvectors: [vecFor(l1), vecFor(l2)],
  };
}

export function powerTrajectory2D(A: Mat2, x0: Vec2, steps: number, normalize = false): Vec2[] {
  const path: Vec2[] = [x0];
  let cur: Vec2 = [...x0];
  for (let k = 1; k <= steps; k++) {
    let nxt = mat2Vec(A, cur);
    if (normalize) {
      const len = Math.hypot(nxt[0], nxt[1]);
      if (len > 1e-9) nxt = [nxt[0] / len, nxt[1] / len];
    }
    path.push(nxt);
    cur = nxt;
  }
  return path;
}

/* ---------------- 09. Quadratic Form, Definiteness & Exact 2x2 SVD ---------------- */

export type DefinitenessKind =
  | "Xác định dương (PD)"
  | "Nửa xác định dương (PSD)"
  | "Xác định âm (ND)"
  | "Không xác định (Yên ngựa)";

export function classifySymmetric2x2(a: number, b: number, c: number, eps = 1e-7): {
  kind: DefinitenessKind;
  eigenvalues: [number, number];
  det: number;
} {
  const eig = eigen2x2([
    [a, b],
    [b, c],
  ]);
  const [l1, l2] = eig.eigenvalues ?? [0, 0];
  let kind: DefinitenessKind = "Không xác định (Yên ngựa)";
  if (l1 > eps && l2 > eps) kind = "Xác định dương (PD)";
  else if (l1 < -eps && l2 < -eps) kind = "Xác định âm (ND)";
  else if (l1 >= -eps && l2 >= -eps) kind = "Nửa xác định dương (PSD)";
  return { kind, eigenvalues: [l1, l2], det: a * c - b * b };
}

export function svd2x2(A: Mat2): {
  U: Mat2;
  sigma: [number, number];
  V: Mat2;
  rank1: Mat2;
  energyRatio1: number;
} {
  const [[a, b], [c, d]] = A;
  const p = a * a + c * c;
  const q = b * b + d * d;
  const r = a * b + c * d;
  const theta = 0.5 * Math.atan2(2 * r, p - q);
  const ct = Math.cos(theta);
  const st = Math.sin(theta);

  const v1: Vec2 = [ct, st];
  const v2: Vec2 = [-st, ct];

  const Av1: Vec2 = [a * v1[0] + b * v1[1], c * v1[0] + d * v1[1]];
  const s1 = Math.hypot(Av1[0], Av1[1]);
  const u1: Vec2 = s1 > 1e-10 ? [Av1[0] / s1, Av1[1] / s1] : [1, 0];

  const Av2: Vec2 = [a * v2[0] + b * v2[1], c * v2[0] + d * v2[1]];
  const s2 = Math.hypot(Av2[0], Av2[1]);
  const u2: Vec2 = s2 > 1e-10 ? [Av2[0] / s2, Av2[1] / s2] : [-u1[1], u1[0]];

  const rank1: Mat2 = [
    [s1 * u1[0] * v1[0], s1 * u1[0] * v1[1]],
    [s1 * u1[1] * v1[0], s1 * u1[1] * v1[1]],
  ];
  const tot = s1 * s1 + s2 * s2;

  return {
    U: [
      [u1[0], u2[0]],
      [u1[1], u2[1]],
    ],
    sigma: [s1, s2],
    V: [
      [v1[0], v2[0]],
      [v1[1], v2[1]],
    ],
    rank1,
    energyRatio1: tot > 1e-12 ? (s1 * s1) / tot : 1,
  };
}
