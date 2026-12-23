import React from 'react';

/** Ground position to drawing position. +x runs down to the right, +y down to the left, z up. */
export const iso = (x: number, y: number, z = 0): [number, number] => [(x - y) * 86.6, (x + y) * 50 - z * 100];

const points = (...list: [number, number, number][]) => list.map((p) => iso(...p).map((v) => v.toFixed(1)).join(',')).join(' ');

/** x, y, z of the lowest corner, then its size along x, y and z. */
export interface Block {
  at: [number, number, number];
  size: [number, number, number];
  fill: string;
}

function Shape({ list, fill, shade }: { list: string; fill: string; shade: number }) {
  return (
    <>
      <polygon points={list} fill={fill} className="iso-face" />
      {shade > 0 && <polygon points={list} fill="#03152b" opacity={shade} />}
    </>
  );
}

function Box({ at: [x, y, z], size: [w, d, h], fill }: Block) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <>
      <Shape list={points([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z])} fill={fill} shade={0.1} />
      <Shape list={points([X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z])} fill={fill} shade={0.26} />
      <Shape list={points([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={fill} shade={0} />
    </>
  );
}

const inFront = (a: Block, b: Block) => [0, 1, 2].some((i) => a.at[i] >= b.at[i] + b.size[i] - 1e-6);

/** Draws boxes from back to front. */
export function Boxes({ list }: { list: Block[] }) {
  const rest = [...list];
  const sorted: Block[] = [];
  while (rest.length) {
    const next = rest.findIndex((a) => !rest.some((b) => b !== a && inFront(a, b) && !inFront(b, a)));
    sorted.push(...rest.splice(Math.max(0, next), 1));
  }
  return sorted.map((block, i) => <Box key={i} {...block} />);
}

export type Heading = 'x' | 'y' | '-y';

const DARK = '#14263d';

/** Delivery truck around the origin. It is described along its own length and then turned. */
export function Truck({ heading }: { heading: Heading }) {
  const part = (u: number, v: number, z: number, length: number, width: number, h: number, fill: string): Block => {
    if (heading === 'x') return { at: [u, v, z], size: [length, width, h], fill };
    if (heading === 'y') return { at: [v, u, z], size: [width, length, h], fill };
    return { at: [v, -u - length, z], size: [width, length, h], fill };
  };
  const wheels = [-0.62, 0.42].flatMap((u) => [part(u, -0.4, 0, 0.24, 0.05, 0.22, DARK), part(u, 0.35, 0, 0.24, 0.05, 0.22, DARK)]);
  return (
    <Boxes
      list={[
        ...wheels,
        part(-0.8, -0.35, 0.1, 1.6, 0.7, 0.07, DARK),
        part(-0.8, -0.35, 0.17, 1.08, 0.7, 0.68, '#ffffff'),
        part(-0.8, -0.36, 0.4, 1.08, 0.01, 0.16, '#0582ff'),
        part(-0.8, 0.35, 0.4, 1.08, 0.01, 0.16, '#0582ff'),
        part(-0.81, -0.28, 0.22, 0.01, 0.56, 0.54, '#d5e3f3'),
        part(0.32, -0.33, 0.17, 0.46, 0.66, 0.5, '#ffd21f'),
        part(0.78, -0.27, 0.4, 0.01, 0.54, 0.2, DARK),
        part(0.42, -0.34, 0.4, 0.26, 0.01, 0.2, DARK),
        part(0.42, 0.33, 0.4, 0.26, 0.01, 0.2, DARK),
        part(0.78, -0.28, 0.22, 0.01, 0.12, 0.08, '#ffffff'),
        part(0.78, 0.16, 0.22, 0.01, 0.12, 0.08, '#ffffff'),
      ]}
    />
  );
}

export function Parcel() {
  return (
    <Boxes
      list={[
        { at: [-0.34, -0.34, 0], size: [0.68, 0.68, 0.52], fill: '#ffd21f' },
        { at: [-0.34, -0.07, 0.52], size: [0.68, 0.14, 0.005], fill: '#0258b8' },
        { at: [0.34, -0.07, 0.2], size: [0.005, 0.14, 0.32], fill: '#0258b8' },
      ]}
    />
  );
}

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <Boxes
      list={[
        { at: [x - 0.05, y - 0.05, 0], size: [0.1, 0.1, 0.18], fill: '#7a5230' },
        { at: [x - 0.2, y - 0.2, 0.18], size: [0.4, 0.4, 0.34], fill: '#2fae74' },
        { at: [x - 0.13, y - 0.13, 0.52], size: [0.26, 0.26, 0.22], fill: '#46c78b' },
      ]}
    />
  );
}

/** One building per step, centred on the origin, about 1.5 wide. */
const BUILDINGS: React.ReactNode[] = [
  // Shop with a striped awning
  <g key="shop">
    <Boxes
      list={[
        { at: [-0.75, -0.65, 0], size: [1.5, 1.1, 0.95], fill: '#ff7f50' },
        { at: [-0.8, -0.7, 0.95], size: [1.6, 1.2, 0.08], fill: '#ffffff' },
        { at: [-0.6, 0.45, 0], size: [0.34, 0.01, 0.55], fill: DARK },
        { at: [-0.1, 0.45, 0.14], size: [0.7, 0.01, 0.38], fill: '#bfe3ff' },
        ...[0, 1, 2, 3, 4, 5].map((i): Block => ({ at: [-0.72 + i * 0.24, 0.45, 0.62], size: [0.24, 0.28, 0.07], fill: i % 2 ? '#ffffff' : '#0582ff' })),
      ]}
    />
  </g>,
  // Packing hall with two gates and parcels outside
  <g key="hall">
    <Boxes
      list={[
        { at: [-0.85, -0.7, 0], size: [1.7, 1.1, 0.8], fill: '#4aa3ff' },
        { at: [-0.85, -0.7, 0.8], size: [1.7, 1.1, 0.07], fill: '#ffffff' },
        { at: [-0.55, -0.45, 0.87], size: [0.4, 0.35, 0.16], fill: '#d5e3f3' },
        { at: [-0.68, 0.4, 0], size: [0.55, 0.01, 0.52], fill: DARK },
        { at: [0.1, 0.4, 0], size: [0.55, 0.01, 0.52], fill: DARK },
        { at: [-0.5, 0.48, 0], size: [0.26, 0.26, 0.2], fill: '#ffd21f' },
        { at: [-0.46, 0.51, 0.2], size: [0.18, 0.18, 0.15], fill: '#ff9b6b' },
      ]}
    />
  </g>,
  // Depot tower
  <g key="depot">
    <Boxes
      list={[
        { at: [-0.8, -0.6, 0], size: [1.6, 1, 0.45], fill: '#35b980' },
        { at: [-0.65, -0.5, 0.45], size: [0.75, 0.75, 0.75], fill: '#ffffff' },
        { at: [-0.7, -0.55, 1.2], size: [0.85, 0.85, 0.08], fill: '#35b980' },
        { at: [-0.58, 0.25, 0.75], size: [0.6, 0.01, 0.26], fill: DARK },
        { at: [0.1, -0.42, 0.75], size: [0.01, 0.58, 0.26], fill: DARK },
        { at: [0.28, 0.4, 0], size: [0.36, 0.01, 0.34], fill: DARK },
        { at: [-0.55, 0.4, 0], size: [0.36, 0.01, 0.34], fill: DARK },
      ]}
    />
  </g>,
  // House
  <g key="house">
    <Boxes
      list={[
        { at: [-0.65, -0.55, 0], size: [1.3, 1, 0.68], fill: '#ffffff' },
        { at: [-0.12, 0.45, 0], size: [0.28, 0.01, 0.48], fill: '#0258b8' },
        { at: [-0.5, 0.45, 0.24], size: [0.26, 0.01, 0.24], fill: '#8fcbff' },
        { at: [0.28, 0.45, 0.24], size: [0.26, 0.01, 0.24], fill: '#8fcbff' },
        { at: [0.65, -0.2, 0.24], size: [0.01, 0.32, 0.24], fill: '#8fcbff' },
      ]}
    />
    <Shape list={points([0.65, -0.55, 0.68], [0.65, 0.45, 0.68], [0.65, -0.05, 1.2])} fill="#ffffff" shade={0.26} />
    <Shape list={points([-0.75, 0.55, 0.6], [0.75, 0.55, 0.6], [0.75, -0.05, 1.24], [-0.75, -0.05, 1.24])} fill="#ff6a4d" shade={0.04} />
    <Shape list={points([0.75, 0.55, 0.6], [0.75, -0.05, 1.24], [0.75, -0.05, 1.14], [0.75, 0.48, 0.58])} fill="#ff6a4d" shade={0.3} />
  </g>,
];

export function Building({ step }: { step: number }) {
  return (
    <>
      {BUILDINGS[step]}
      <Tree x={-1.15} y={0.45} />
    </>
  );
}
