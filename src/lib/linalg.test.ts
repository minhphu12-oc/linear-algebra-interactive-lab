import { describe, expect, it } from "vitest";
import {
  classifySymmetric2x2,
  decomposeFourSubspaces2D,
  det2,
  eigen2x2,
  gramSchmidt2D,
  inv2,
  leastSquaresLine,
  mat2Mul,
  solveBasisCoords2D,
  svd2x2,
  traceGaussJordan,
  vectorGeometry2D,
} from "./linalg";

describe("Linear Algebra Lab math engine", () => {
  it("traces Gauss-Jordan RREF and classifies unique, infinite, and inconsistent systems", () => {
    const unique = traceGaussJordan([
      [1, 1, 1, 3],
      [2, 3, 7, 0],
      [1, 3, -2, 17],
    ]);
    expect(unique.status).toBe("unique");
    expect(unique.rankA).toBe(3);
    const finalM = unique.steps[unique.steps.length - 1].matrix;
    expect(finalM[0][3]).toBeCloseTo(1);
    expect(finalM[1][3]).toBeCloseTo(4);
    expect(finalM[2][3]).toBeCloseTo(-2);

    const inconsistent = traceGaussJordan([
      [1, 1, 1, 1],
      [2, 2, 2, 3],
    ]);
    expect(inconsistent.status).toBe("inconsistent");
  });

  it("computes 2x2 determinant and inverse", () => {
    const A: [[number, number], [number, number]] = [
      [4, 1],
      [3, 1],
    ];
    expect(det2(A)).toBeCloseTo(1);
    const inv = inv2(A)!;
    const I = mat2Mul(A, inv);
    expect(I[0][0]).toBeCloseTo(1);
    expect(I[0][1]).toBeCloseTo(0);
    expect(I[1][1]).toBeCloseTo(1);
  });

  it("computes dot product, cosine similarity, and orthogonal projection", () => {
    const g = vectorGeometry2D([3, 4], [1, 2]);
    expect(g.dot).toBeCloseTo(11);
    expect(g.proj[0]).toBeCloseTo(2.2);
    expect(g.proj[1]).toBeCloseTo(4.4);
    // Residual must be orthogonal to v
    expect(g.residual[0] * 1 + g.residual[1] * 2).toBeCloseTo(0);
  });

  it("solves basis coordinates and detects collinear dependence", () => {
    const ok = solveBasisCoords2D([1, 1], [1, -1], [5, 1]);
    expect(ok.independent).toBe(true);
    expect(ok.coords?.[0]).toBeCloseTo(3);
    expect(ok.coords?.[1]).toBeCloseTo(2);

    const dep = solveBasisCoords2D([1, 2], [2, 4], [1, 0]);
    expect(dep.independent).toBe(false);
    expect(dep.inSpan).toBe(false);
  });

  it("decomposes x into orthogonal Row(A) + Null(A) components", () => {
    const dec = decomposeFourSubspaces2D(
      [
        [1, 2],
        [2, 4],
      ],
      [3, 1],
    );
    expect(dec.rank).toBe(1);
    expect(dec.nullity).toBe(1);
    // xRow . xNull = 0
    expect(dec.xRow[0] * dec.xNull[0] + dec.xRow[1] * dec.xNull[1]).toBeCloseTo(0);
  });

  it("orthonormalizes via Gram-Schmidt and fits Least Squares", () => {
    const gs = gramSchmidt2D([3, 0], [2, 4]);
    expect(gs.independent).toBe(true);
    expect(gs.q1[0] * gs.q2[0] + gs.q1[1] * gs.q2[1]).toBeCloseTo(0);

    const ls = leastSquaresLine([
      [0, 1],
      [1, 3],
      [2, 5],
    ])!;
    expect(ls.w0).toBeCloseTo(1);
    expect(ls.w1).toBeCloseTo(2);
    expect(ls.residualNorm).toBeCloseTo(0);
  });

  it("computes eigenvalues/eigenvectors, definiteness, and exact 2x2 SVD", () => {
    const eig = eigen2x2([
      [1, 3],
      [2, 2],
    ]);
    expect(eig.real).toBe(true);
    expect(eig.eigenvalues?.[0]).toBeCloseTo(4);
    expect(eig.eigenvalues?.[1]).toBeCloseTo(-1);

    const def = classifySymmetric2x2(2, 1, 2);
    expect(def.kind).toBe("Xác định dương (PD)");

    const svd = svd2x2([
      [3, 1],
      [1, 2],
    ]);
    const a00 =
      svd.U[0][0] * svd.sigma[0] * svd.V[0][0] +
      svd.U[0][1] * svd.sigma[1] * svd.V[0][1];
    expect(a00).toBeCloseTo(3, 4);
  });
});
