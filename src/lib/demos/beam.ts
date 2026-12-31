/**
 * A small Euler–Bernoulli beam solver.
 *
 * Two-node Hermite elements with a deflection and a rotation at each node,
 * assembled into one stiffness matrix and solved by Gaussian elimination with
 * partial pivoting. Units are SI throughout: N, m, Pa.
 */

export type Support = "simply" | "cantilever" | "propped" | "fixed";

export interface BeamInput {
  length: number;
  /** Flexural rigidity, E × I, in N·m². */
  EI: number;
  support: Support;
  /** Point load, positive downwards, at `position` metres from the left. */
  load: number;
  position: number;
  /** Uniform load in N/m, positive downwards. */
  udl: number;
  elements?: number;
}

export interface BeamResult {
  x: number[];
  /** Deflection, positive downwards. */
  deflection: number[];
  /** Shear and moment sampled at both ends of every element. */
  sampleX: number[];
  shear: number[];
  moment: number[];
  maxDeflection: { value: number; x: number };
}

/** Solves A·u = b in place. A must be square and non-singular. */
export function gaussianElimination(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    if (Math.abs(A[pivot][col]) < 1e-12) throw new Error("The structure is not restrained.");
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];

    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / A[col][col];
      if (factor === 0) continue;
      for (let k = col; k < n; k++) A[row][k] -= factor * A[col][k];
      b[row] -= factor * b[col];
    }
  }

  const u = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let k = row + 1; k < n; k++) sum -= A[row][k] * u[k];
    u[row] = sum / A[row][row];
  }
  return u;
}

/** Restrained degrees of freedom: 2i is deflection and 2i + 1 is rotation at node i. */
function restrained(support: Support, lastNode: number): Set<number> {
  const right = 2 * lastNode;
  switch (support) {
    case "simply":
      return new Set([0, right]);
    case "cantilever":
      return new Set([0, 1]);
    case "propped":
      return new Set([0, 1, right]);
    case "fixed":
      return new Set([0, 1, right, right + 1]);
  }
}

export function solveBeam(input: BeamInput): BeamResult {
  const { length, EI, support, load, position, udl } = input;
  const target = input.elements ?? 40;

  // Uniform mesh, with an extra node under the point load so it lands exactly.
  const nodes = Array.from({ length: target + 1 }, (_, i) => (i * length) / target);
  const at = Math.min(length, Math.max(0, position));
  let loadNode = nodes.findIndex((x) => Math.abs(x - at) < length * 1e-6);
  if (loadNode === -1) {
    loadNode = nodes.findIndex((x) => x > at);
    nodes.splice(loadNode, 0, at);
  }

  const n = nodes.length;
  const K = Array.from({ length: 2 * n }, () => new Array<number>(2 * n).fill(0));
  const F = new Array<number>(2 * n).fill(0);
  F[2 * loadNode] += load;

  const elementK = (h: number) => {
    const c = EI / h ** 3;
    return [
      [12 * c, 6 * h * c, -12 * c, 6 * h * c],
      [6 * h * c, 4 * h * h * c, -6 * h * c, 2 * h * h * c],
      [-12 * c, -6 * h * c, 12 * c, -6 * h * c],
      [6 * h * c, 2 * h * h * c, -6 * h * c, 4 * h * h * c],
    ];
  };
  const elementF = (h: number) => [
    (udl * h) / 2,
    (udl * h * h) / 12,
    (udl * h) / 2,
    -(udl * h * h) / 12,
  ];

  for (let e = 0; e < n - 1; e++) {
    const h = nodes[e + 1] - nodes[e];
    const k = elementK(h);
    const f = elementF(h);
    for (let i = 0; i < 4; i++) {
      F[2 * e + i] += f[i];
      for (let j = 0; j < 4; j++) K[2 * e + i][2 * e + j] += k[i][j];
    }
  }

  const fixed = restrained(support, n - 1);
  const free = Array.from({ length: 2 * n }, (_, i) => i).filter((i) => !fixed.has(i));
  const reduced = gaussianElimination(
    free.map((i) => free.map((j) => K[i][j])),
    free.map((i) => F[i])
  );
  const u = new Array<number>(2 * n).fill(0);
  free.forEach((dof, i) => (u[dof] = reduced[i]));

  // Element end forces, f = k·u − (equivalent nodal loads).
  const sampleX: number[] = [];
  const shear: number[] = [];
  const moment: number[] = [];
  for (let e = 0; e < n - 1; e++) {
    const h = nodes[e + 1] - nodes[e];
    const k = elementK(h);
    const f = elementF(h);
    const end = k.map((row, i) => row.reduce((s, kij, j) => s + kij * u[2 * e + j], 0) - f[i]);
    // Sagging moments positive. Deflection is positive downwards here.
    sampleX.push(nodes[e], nodes[e + 1]);
    shear.push(-end[0], end[2]);
    moment.push(end[1], -end[3]);
  }

  const deflection = nodes.map((_, i) => u[2 * i]);
  let peak = 0;
  deflection.forEach((v, i) => {
    if (Math.abs(v) > Math.abs(deflection[peak])) peak = i;
  });

  return {
    x: nodes,
    deflection,
    sampleX,
    shear,
    moment,
    maxDeflection: { value: deflection[peak], x: nodes[peak] },
  };
}
