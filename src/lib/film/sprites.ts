/** [sheet, x, y, width, height, anchor x, anchor y, pixels per unit] */
export type Sprite = [number, number, number, number, number, number, number, number];

export interface SpriteSet {
  sheets: string[];
  sprites: Record<string, Sprite>;
  anchors?: Record<string, Record<string, [number, number]>>;
}

export interface LoadedSprites extends SpriteSet {
  /** Decoded bitmaps: drawing from an <img> could decode it again in the middle of the scroll. */
  images: ImageBitmap[];
}

/** Takes the JSON as `unknown`: TypeScript reads its tuples as plain arrays. */
export async function loadSprites(json: unknown): Promise<LoadedSprites> {
  const set = json as SpriteSet;
  const images = await Promise.all(
    set.sheets.map(async (src) => {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`${src}: ${response.status}`);
      return createImageBitmap(await response.blob());
    })
  );
  return { ...set, images };
}

export const releaseSprites = (set: LoadedSprites | null) => set?.images.forEach((image) => image.close());

interface DrawOptions {
  rotate?: number;
  /** Extra stretch around the anchor, or around `originY` (in units below the anchor). */
  stretchX?: number;
  stretchY?: number;
  originY?: number;
  alpha?: number;
}

/** A 2D canvas that covers the stage. All coordinates are CSS pixels. */
export class SpriteCanvas {
  readonly ctx: CanvasRenderingContext2D;
  width = 1;
  height = 1;
  private dpr = 1;
  /** Area painted by the last frame, so that only it has to be cleared. */
  private dirty: [number, number, number, number] | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No 2D canvas');
    this.ctx = ctx;
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    // More than 1.5 does not show, the sprites carry no more detail
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.dirty = null;
  }

  clear() {
    if (!this.dirty) return;
    const [x0, y0, x1, y1] = this.dirty;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    this.dirty = null;
  }

  /** Marks a circle (CSS pixels) as painted. */
  touch(x: number, y: number, radius: number) {
    const d = this.dpr;
    const box = [(x - radius) * d, (y - radius) * d, (x + radius) * d, (y + radius) * d];
    const o = this.dirty;
    this.dirty = [
      Math.floor(Math.max(0, Math.min(box[0], o?.[0] ?? Infinity))),
      Math.floor(Math.max(0, Math.min(box[1], o?.[1] ?? Infinity))),
      Math.ceil(Math.min(this.canvas.width, Math.max(box[2], o?.[2] ?? 0))),
      Math.ceil(Math.min(this.canvas.height, Math.max(box[3], o?.[3] ?? 0))),
    ];
  }

  /** Moves the drawing origin to a point, for shapes drawn on top of a sprite. */
  at(x: number, y: number, rotate = 0) {
    const { ctx, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
    if (rotate) ctx.rotate(rotate);
    return ctx;
  }

  draw(set: LoadedSprites, key: string, x: number, y: number, unit: number, options: DrawOptions = {}) {
    const sprite = set.sprites[key];
    if (!sprite) return;
    const { rotate = 0, stretchX = 1, stretchY = 1, originY = 0, alpha = 1 } = options;
    const [sheet, sx, sy, w, h, ax, ay, ppu] = sprite;
    const k = unit / ppu;
    const reach = Math.hypot(Math.max(ax, w - ax), Math.max(ay, h - ay)) * k * Math.max(stretchX, stretchY, 1) + Math.abs(originY * unit);
    if (x + reach < 0 || x - reach > this.width || y + reach < 0 || y - reach > this.height || alpha <= 0) return;
    this.touch(x, y, reach);
    const ctx = this.at(x, y, rotate);
    if (stretchX !== 1 || stretchY !== 1) {
      ctx.translate(0, originY * unit);
      ctx.scale(stretchX, stretchY);
      ctx.translate(0, -originY * unit);
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(set.images[sheet], sx, sy, w, h, -ax * k, -ay * k, w * k, h * k);
    ctx.globalAlpha = 1;
  }
}
