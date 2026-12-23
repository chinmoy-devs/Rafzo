const ROWS = [[6, 3, 3], [3, 3, 3, 3], [3, 3, 6], [3, 3, 3, 3]];
/** Rows for the end of the list, so the last one is always full. */
const ENDINGS: Record<number, number[]> = { 1: [12], 2: [6, 6], 3: [6, 3, 3], 4: [3, 3, 3, 3], 5: [6, 3, 3] };

export interface Span {
  /** Columns out of 12 on wide screens. */
  wide: number;
  /** Columns out of 2 on phones and tablets. */
  narrow: number;
}

/** Widths that fill every row, however many products the filters leave. */
export function spansFor(count: number): Span[] {
  const wide: number[] = [];
  for (let row = 0; wide.length < count; row++) {
    const left = count - wide.length;
    const next = ROWS[row % ROWS.length];
    wide.push(...(left > 5 || left === next.length ? next : ENDINGS[left]));
  }
  return wide.map((w, i) => {
    // One large card, then two rows of two. A single card at the end takes the whole row
    const alone = i === count - 1 && i % 5 % 2 === 1;
    return { wide: w, narrow: i % 5 === 0 || alone ? 2 : 1 };
  });
}
