import { clamp, ease, lerp, seg, wobble } from './math';
import { runScrollLoop } from './scrollLoop';
import {
  CAMERA, CLOSED_CENTER, FRAMES, LED, MIDDLE, ORDER, PITCH, REST, SpeakerPart, WOOFER_RADIUS, openPose,
} from './speakerPose';
import { LoadedSprites, SpriteCanvas, loadSprites, releaseSprites } from './sprites';

/**
 * Scroll film for the speaker. Time is measured in screens of scroll:
 *
 *   0.0 - 1.0  hero: the speaker turns once and grows
 *   1.0 - 2.2  it comes apart into six labelled layers
 *   2.2 - 2.8  the layers fly off, the woofer drops onto word 1
 *   3.0 - 3.9  the woofer rolls along the letters and jumps to word 2
 *   3.9 - 4.8  the layers drop back in, one by one
 *   5.0 - 5.7  the finished speaker jumps to word 3 and lands
 *   6.6 - 7.5  the camera flies through the light slot into the next section
 *
 * The speaker is a set of pictures rendered from the 3D model in design/3d.
 */
export const FILM = { length: 7.5, portal: 6.6 };

const T = { tilt: 0.98, land1: 2.8, roll: 3.02, seat: 3.95, jump: 5, land2: 5.75 };
/** When each layer drops back in: [start, landed]. */
const DROP: Partial<Record<SpeakerPart, [number, number]>> = {
  cells: [3.45, 3.72],
  lens: [4.02, 4.24],
  sleeve: [4.2, 4.48],
  cap: [4.46, 4.7],
};
const [LENS_IN, SLEEVE_IN, CAP_IN] = [DROP.lens![1], DROP.sleeve![1], DROP.cap![1]];

/** Where a point of the upright speaker lands in the picture, in units from its center (y down). */
const BAKED_DISTANCE = CAMERA / 0.18;
function upright(x: number, y: number, z: number) {
  const up = (y - CLOSED_CENTER) * Math.cos(PITCH) - z * Math.sin(PITCH);
  const near = (y - CLOSED_CENTER) * Math.sin(PITCH) + z * Math.cos(PITCH);
  const f = BAKED_DISTANCE / (BAKED_DISTANCE - near);
  return { x: x * f, y: -up * f, f };
}
/** Lowest point of the foot: the speaker stands and squashes on it. */
const GROUND = upright(0, 0, 0.86).y;
const SLOT = upright(0, LED.y, 1);
/** Anchor of the close-up picture. */
const LOWER = upright(0, 0.62, 0);

interface Word {
  el: HTMLElement;
  fill: HTMLElement;
  caption: HTMLElement | null;
  letters: { nodes: HTMLElement[]; dx: number }[];
  width: number;
  center: number;
}

export async function mountSpeakerFilm(section: HTMLElement, onReady?: () => void) {
  const one = <E extends HTMLElement>(name: string) => section.querySelector<E>(`[data-film="${name}"]`)!;
  const all = (name: string) => [...section.querySelectorAll<HTMLElement>(`[data-film="${name}"]`)];

  const stage = one('stage');
  const world = one('world');
  const backdrop = one('backdrop');
  const glow = one('glow');
  const poster = one('poster');
  const rings = all('ring');
  const labels = all('label');
  const exits = all('exit');

  const portrait = stage.clientWidth < 1024;
  const core = await import('./sprites/speaker.json').then((m) => loadSprites(m.default));
  // The hero only needs the small set. The opened layers arrive while the visitor is still reading it.
  let open: LoadedSprites | null = null;
  let stopped = false;
  (portrait ? import('./sprites/speaker-portrait.json') : import('./sprites/speaker-wide.json'))
    .then((m) => loadSprites(m.default))
    .then((set) => (stopped ? releaseSprites(set) : (open = set)))
    .catch((error) => console.warn('The exploded view could not load.', error));
  const view = portrait ? 'p' : 'w';
  const canvas = new SpriteCanvas(one<HTMLCanvasElement>('canvas'));
  const pointer = { x: 0, y: 0 };

  const words: Word[] = all('word').map((el) => {
    const layers = [...el.querySelectorAll<HTMLElement>('[data-film="layer"]')];
    const count = layers[0].children.length;
    return {
      el,
      fill: layers[layers.length - 1],
      caption: el.querySelector<HTMLElement>('[data-film="caption"]'),
      letters: Array.from({ length: count }, (_, i) => ({ nodes: layers.map((l) => l.children[i] as HTMLElement), dx: 0 })),
      width: 0,
      center: 0,
    };
  });

  // --- Layout ---
  let W = 1, H = 1;
  let floor = 0, wordTop = 0, capHeight = 0, wheel = 0;
  let hero = { x: 0, y: 0, u: 0 };
  let uBig = 0, uExploded = 0, uBuilt = 0;

  const layout = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    canvas.resize(W, H);

    // Same place and size as the poster image, so the swap is invisible
    const box = poster.offsetParent ? poster.getBoundingClientRect() : null;
    const stageBox = stage.getBoundingClientRect();
    if (box && box.height > 0) {
      // The body fills x 0.327-0.65 and y 0.321-0.792 of the 904 x 1200 picture
      const k = Math.min(box.width / 904, box.height / 1200);
      const cx = box.left - stageBox.left + box.width / 2;
      const cy = box.top - stageBox.top + box.height / 2;
      hero = { x: cx - 10.5 * k, y: cy + 68 * k, u: 143 * k };
    }

    floor = H * (portrait ? 0.6 : 0.62);
    const family = getComputedStyle(words[0].el).fontFamily;
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.font = `900 100px ${family}`;
    const m = ctx.measureText('E');
    const capRatio = m.actualBoundingBoxAscent / 100;
    const base = 0.5 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200;
    const widest = Math.max(...words.map((w) => ctx.measureText(w.fill.textContent || '').width)) / 100;
    const font = Math.min((H * 0.27) / capRatio, (W * (portrait ? 0.9 : 0.8)) / (widest * 0.95));
    capHeight = font * capRatio;

    world.style.setProperty('--film-font', `${font}px`);
    wordTop = floor - (base - capRatio) * font;
    let cursor = 0;
    words.forEach((w, i) => {
      w.width = w.fill.offsetWidth;
      if (i > 0) cursor += words[i - 1].width / 2 + w.width / 2 + Math.max(W * 0.3, font * 0.8);
      w.center = cursor;
      w.el.style.left = `${W / 2 + cursor - w.width / 2}px`;
      w.el.style.top = `${wordTop}px`;
      w.letters.forEach((l) => (l.dx = l.nodes[0].offsetLeft + l.nodes[0].offsetWidth / 2 - w.width / 2));
      if (w.caption) w.caption.style.top = `${base * font + H * 0.045}px`;
    });

    uBig = portrait ? Math.min(H * 0.112, W * 0.3) : H * 0.15;
    uExploded = portrait ? Math.min((H * 0.78) / 9, (W * 0.96) / 5.2) : Math.min((W * 0.8) / 7.4, H * 0.121);
    uBuilt = Math.min((floor - H * 0.14) / 4.13, W * 0.3);
    wheel = Math.min(H * 0.145, W * 0.24);
  };

  // --- One frame ---
  /** Extra height taken away from the letters around `dx` by an impact. */
  const press = (s: number, at: number, amount: number, dx: number, spread: number) =>
    amount * wobble(s - at, 10, 24) * Math.exp(-((dx / spread) ** 2));

  const update = (s: number, time: number) => {
    const { land1, roll, seat, jump, land2 } = T;
    const portal = seg(s, FILM.portal, FILM.length, ease.linear);

    // Hero copy
    for (const el of exits) {
      const [from, to] = (el.dataset.range || '0,0.4').split(',').map(Number);
      const t = seg(s, from, to, ease.in);
      const x = Number(el.dataset.x || 0) * t * W;
      const y = Number(el.dataset.y || 0) * t * H;
      el.style.transform = t ? `translate3d(${x}px,${y}px,0) rotate(${Number(el.dataset.rotate || 0) * t}deg)` : '';
      el.style.opacity = String(1 - (el.dataset.fade === undefined ? seg(t, 0.7, 1) : seg(t, 0, 0.8)));
      el.style.visibility = t >= 1 ? 'hidden' : '';
    }
    const intro = seg(s, 0.3, 1.5);
    backdrop.style.opacity = String(1 - intro);
    backdrop.style.transform = `scale(${1 + seg(s, 0, 1.5, ease.linear) * 0.35})`;

    // Track of words. `track` is the word position that sits in the middle of the screen.
    const go1 = seg(s, roll, seat, ease.soft);
    const go2 = seg(s, jump + 0.04, land2 - 0.05, ease.soft);
    const track = lerp(lerp(words[0].center, words[1].center, go1), words[2].center, go2);
    const rise = 1 - seg(s, 2.05, 2.62, ease.out);
    const lift = rise * (H - floor + capHeight * 0.2);

    // Beat that keeps the last word alive
    const live = seg(s, land2, land2 + 0.2) * (1 - portal);
    const beat = live * Math.pow(Math.max(0, Math.sin(time * 5.4)), 6);

    const hits = [
      { word: 0, at: land1, amount: 0.24 },
      { word: 1, at: seat, amount: 0.1 },
      { word: 1, at: LENS_IN, amount: 0.07 },
      { word: 1, at: SLEEVE_IN, amount: 0.14 },
      { word: 1, at: CAP_IN, amount: 0.12 },
      { word: 2, at: land2, amount: 0.36 },
    ];
    const pressed = (word: number, dx: number) =>
      hits.reduce((sum, h) => (h.word === word ? sum + press(s, h.at, h.amount, dx, W * 0.26) : sum), 0);

    words.forEach((w, i) => {
      const x = -track;
      const screen = w.center - track;
      const visible = rise < 1 && Math.abs(screen) < W / 2 + w.width / 2 + 40;
      w.el.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      w.el.style.transform = `translate3d(${x}px,${lift}px,0)`;
      const at = [land1, 3.5, land2][i];
      const t = seg(s, at, at + 0.26, ease.out);
      w.fill.style.clipPath = t >= 1 ? 'none' : `circle(${t * (w.width * 0.62 + capHeight)}px at 50% ${floor - wordTop}px)`;
      if (w.caption) {
        const show = seg(s, at + 0.08, at + 0.3) * (1 - seg(Math.abs(screen), W * 0.08, W * 0.42));
        w.caption.style.opacity = String(show);
      }
      w.letters.forEach((l) => {
        const wave = i === 2 ? live * 0.05 * Math.sin((s - land2) * 16 - Math.abs(l.dx) / 90) - beat * 0.06 : 0;
        const sy = 1 - pressed(i, l.dx) - wave;
        const tr = Math.abs(sy - 1) < 0.0005 ? '' : `scale(${1 - (sy - 1) * 0.18},${sy})`;
        for (const n of l.nodes) if (n.style.transform !== tr) n.style.transform = tr;
      });
    });

    canvas.clear();
    const slotLevel = clamp(Math.max(1 - seg(s, 1.02, 1.62), seg(s, CAP_IN, CAP_IN + 0.08)));

    /** Light slot and touch marks, drawn live on an upright speaker turned by `yaw`. */
    const details = (x: number, y: number, unit: number, yaw: number, rotate: number, sx: number, sy: number, top: boolean) => {
      const ctx = canvas.at(x, y, rotate);
      ctx.scale(unit, unit);
      ctx.translate(0, GROUND);
      ctx.scale(sx, sy);
      ctx.translate(0, -GROUND);
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      if (cos > 0.04) {
        const p = upright(sin, LED.y, cos);
        const level = 0.18 + slotLevel * 0.82;
        const halfW = LED.w * 0.405, halfH = LED.h / 2 - LED.w * 0.095;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.transform(cos * p.f, -sin * Math.sin(PITCH) * p.f, 0, Math.cos(PITCH) * p.f, 0, 0);
        ctx.beginPath();
        ctx.roundRect(-halfW, -halfH, halfW * 2, halfH * 2, halfW);
        ctx.lineWidth = LED.w * 0.19;
        ctx.strokeStyle = `rgba(255,255,255,${level})`;
        ctx.stroke();
        ctx.restore();
      }
      if (top) {
        const p = upright(0, 3.841, 0);
        ctx.translate(p.x, p.y);
        ctx.scale(p.f, p.f * Math.sin(PITCH));
        ctx.rotate(-yaw);
        ctx.strokeStyle = 'rgba(139,149,163,.9)';
        ctx.lineWidth = 0.018;
        ctx.beginPath();
        ctx.arc(0, 0, 0.178, 0, 7);
        ctx.moveTo(-0.55, 0);
        ctx.lineTo(-0.45, 0);
        ctx.moveTo(0.45, 0);
        ctx.lineTo(0.55, 0);
        ctx.moveTo(0.5, -0.05);
        ctx.lineTo(0.5, 0.05);
        ctx.stroke();
      }
    };

    // --- First half: hero, turn, exploded view ---
    const cam = seg(s, 0, 0.85);
    const e = seg(s, T.tilt, 1.6, ease.inOut);
    const pose = openPose(e, portrait);
    const unit = lerp(lerp(hero.u, uBig, cam), uExploded, e);
    const cx = lerp(hero.x, W / 2, cam);
    const cy = lerp(hero.y, H * lerp(0.52, 0.54, e), cam) - (1 - cam) * Math.sin(time * 1.3) * H * 0.006;
    const lens = CAMERA * H;
    /** Screen position of a point `along` units up the axis, seen through the lens. */
    const onAxis = (along: number) => {
      const f = lens / Math.max(lens * 0.2, lens - pose.axis.z * along * unit);
      return { x: cx + pose.axis.x * along * unit * f, y: cy - pose.axis.y * along * unit * f, f };
    };

    if (s < T.tilt || (!open && s < T.land1)) {
      const yaw = Math.PI * 2 * seg(s, 0.02, T.tilt, ease.soft) + pointer.x * 0.5 * (1 - seg(s, 0.5, 0.9));
      canvas.draw(core, 'closed', cx, cy, unit);
      details(cx, cy, unit, yaw, 0, 1, 1, true);
    } else if (s < T.land1) {
      const k = Math.round(e * (FRAMES.open - 1));
      const baked = openPose(k / (FRAMES.open - 1), portrait).axis;
      // The picture shows the nearest baked angle. The rest of the turn is added flat.
      const rotate = Math.atan2(pose.axis.x, pose.axis.y) - Math.atan2(baked.x, baked.y);
      ORDER.forEach((name, i) => {
        if (!open || (name === 'woofer' && s > 2.18)) return;
        const away = seg(s, 2.16 + Math.abs(i - 2) * 0.03, 2.66 + Math.abs(i - 2) * 0.03, ease.in);
        const home = pose.along(name);
        // The open layers keep drifting apart a little, so the view never freezes
        const drift = (i - 2.5) * 0.09 * seg(s, 1.5, 2.3, ease.linear);
        const p = onAxis(home + drift + ((i < 2 ? -1 : 1) * away * Math.max(W, H) * 1.25) / unit);
        canvas.draw(open, `open-${view}-${name}-${k}`, p.x, p.y, (unit * p.f) / onAxis(home).f, { rotate });
      });
    }

    // --- Second half: rebuilt on word 2, then thrown to word 3 ---
    const airborne = seg(s, jump, land2, ease.linear);
    const arc = 4 * airborne * (1 - airborne);
    const floorNow = floor + (airborne >= 1 ? pressed(2, 0) : pressed(1, 0)) * capHeight - beat * 0.05 * capHeight;
    const squash =
      0.55 * (press(s, seat, 0.05, 0, 1) + press(s, LENS_IN, 0.06, 0, 1) + press(s, SLEEVE_IN, 0.12, 0, 1)) +
      0.7 * press(s, CAP_IN, 0.12, 0, 1) +
      0.8 * press(s, land2, 0.26, 0, 1) -
      0.07 * Math.sin(airborne * Math.PI) +
      0.02 * beat;
    const zoom = Math.exp(portal * portal * 0.35 * 5.6 + portal * 0.65 * 5.6);
    const u2 = uBuilt * zoom;
    const bodyX = W / 2 + (s < jump ? words[1].center - track : 0);
    let bodyY = floorNow - arc * H * 0.13 - GROUND * u2;
    const body = { stretchX: 1 + squash * 0.5, stretchY: 1 - squash, originY: GROUND };

    if (portal > 0) {
      // Keep the light slot on the lens axis while the camera flies in
      const start = floor - (GROUND - SLOT.y) * uBuilt;
      const slotY = lerp(start, H / 2, seg(portal, 0, 0.45));
      bodyY = slotY - SLOT.y * u2;
      const close = seg(u2 / core.sprites.closed[7], 1, 1.6);
      if (close < 1) canvas.draw(core, 'closed', bodyX, bodyY, u2);
      if (close > 0) closeUp(u2, bodyX, bodyY, close);
      details(bodyX, bodyY, u2, 0, 0, 1, 1, false);
    } else if (s >= CAP_IN) {
      const rotate = 0.16 * Math.sin(airborne * Math.PI * 2);
      const yaw = Math.PI * 2 * seg(s, jump, land2, ease.soft) + pointer.x * 0.35 * live * (1 - seg(s, 6.2, 6.6));
      canvas.draw(core, 'closed', bodyX, bodyY, u2, { ...body, rotate });
      details(bodyX, bodyY, u2, yaw, rotate, body.stretchX, body.stretchY, true);
    } else if (s >= roll) {
      for (const name of ORDER) {
        if (name === 'woofer') {
          if (s >= seat && s < SLEEVE_IN) canvas.draw(core, 'up-woofer', bodyX, bodyY, u2, body);
          continue;
        }
        if (s >= SLEEVE_IN && (name === 'cells' || name === 'lens')) continue;
        const drop = DROP[name];
        const t = drop ? seg(s, drop[0], drop[1], ease.in) : 1;
        if (!t) continue;
        const fall = (1 - t) * (floor + H * 0.25);
        canvas.draw(core, `up-${name}`, bodyX, bodyY - fall, u2, t < 1 ? { rotate: (1 - t) * -0.12 } : body);
        if (name === 'base') details(bodyX, bodyY, u2, 0, 0, body.stretchX, body.stretchY, false);
      }
    }

    // --- The woofer links both halves: it falls, rolls, jumps and becomes a layer again ---
    const wheelUnit = wheel / WOOFER_RADIUS;
    if (s > 2.18 && s < seat) {
      const dist = words[1].center - words[0].center;
      const edge = clamp((words[0].width / 2 - wheel * 0.15) / dist);
      const rolled = Math.min(go1, edge) * dist;
      const hop = clamp((go1 - edge) / (1 - edge));
      const ground = floor + pressed(0, rolled) * capHeight;
      if (s < land1) {
        const t = seg(s, 2.18, 2.58, ease.inOut);
        const from = onAxis(pose.along('woofer') - 0.045);
        const y = lerp(H * 0.27, ground - wheel, seg(s, 2.52, land1, ease.in));
        const k = Math.round(t * (FRAMES.tip - 1));
        if (open) canvas.draw(open, `tip-${view}-${k}`, lerp(from.x, W / 2, t), lerp(from.y, y, t), lerp(unit, wheelUnit, t));
      } else if (hop <= 0) {
        const bounce = Math.abs(wobble(s - land1, 9, 20)) * H * 0.05;
        const y = ground - wheel - bounce;
        // Whole turns, so the jump starts with the ring the right way up
        const turns = Math.max(1, Math.round((edge * dist) / (Math.PI * 2 * wheel)));
        canvas.draw(core, 'wheel', W / 2, y, wheelUnit);
        canvas.draw(core, 'wheel-ring', W / 2, y, wheelUnit, { rotate: Math.PI * 2 * turns * clamp(go1 / edge) });
      } else {
        const flat = seg(hop, 0.12, 0.95);
        const seatY = bodyY + upright(0, REST.woofer + MIDDLE.woofer, 0).y * u2;
        const y = lerp(floor - wheel, seatY, hop) - 4 * hop * (1 - hop) * H * 0.2;
        const k = Math.round(flat * (FRAMES.flat - 1));
        canvas.draw(core, `flat-${k}`, W / 2, y, lerp(wheelUnit, u2, flat), { rotate: Math.sin(hop * Math.PI) * 0.35 });
      }
    }

    // Labels of the exploded view
    labels.forEach((el, i) => {
      const name = el.dataset.part as SpeakerPart;
      const show = seg(s, 1.42 + i * 0.045, 1.6 + i * 0.045) * (1 - seg(s, 2.1, 2.22));
      el.style.visibility = show > 0 ? 'visible' : 'hidden';
      if (!show) return;
      const p = onAxis(pose.along(name));
      // The stack leans, so on a phone the free space is right of the lower layers and left of the upper ones
      const side = portrait ? (i < 2 || name === 'lens' ? 1 : -1) : i % 2 ? 1 : -1;
      const x = p.x + side * unit * (portrait ? 1.18 : 0.62);
      const y = portrait ? p.y : clamp(p.y + side * unit * 0.98, 140, H - 100);
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      el.dataset.side = String(side);
      el.style.setProperty('--draw', String(show));
    });

    // Glow and sound waves
    const boom = seg(s, land2, land2 + 0.75, ease.linear);
    glow.style.opacity = String(clamp(seg(s, 0.6, 1.5) * 0.55 + live * 0.45 + beat * 0.2) * (1 - portal));
    glow.style.transform = `scale(${1 + live * 0.35 + beat * 0.06})`;
    rings.forEach((el, i) => {
      const t = clamp(boom * 1.9 - i * 0.2);
      const loop = (t + live * ((time * 0.16) % 1) * 0.3) % 1.3;
      const o = t <= 0 ? 0 : Math.sin(Math.PI * clamp(loop)) * (1 - seg(portal, 0, 0.2));
      el.style.opacity = String(o * 0.75);
      el.style.transform = `translate(-50%,-50%) scale(${0.24 + loop * 1.9})`;
    });

    // The camera flies past the letters, then the slot opens onto the next section
    if (portal > 0) {
      const start = floor - (GROUND - SLOT.y) * uBuilt;
      world.style.transformOrigin = `${W / 2}px ${start}px`;
      world.style.transform = `translateY(${(H / 2 - start) * seg(portal, 0, 0.45)}px) scale(${Math.min(zoom, 9)})`;
      world.style.opacity = String(1 - seg(portal, 0.12, 0.36));
      const hw = Math.min(LED.w * 0.31 * SLOT.f * u2, W);
      const hh = Math.min((LED.h - LED.w * 0.38) * 0.5 * Math.cos(PITCH) * SLOT.f * u2, H * 2);
      const x = W / 2, y = bodyY + SLOT.y * u2;
      stage.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z M${x - hw} ${y - hh + hw}A${hw} ${hw} 0 0 1 ${x + hw} ${y - hh + hw}V${y + hh - hw}A${hw} ${hw} 0 0 1 ${x - hw} ${y + hh - hw}Z")`;
    } else if (stage.style.clipPath) {
      world.style.transform = world.style.opacity = stage.style.clipPath = '';
    }
    stage.style.visibility = s >= FILM.length ? 'hidden' : '';
  };

  /** Close-up of the base. Draws only the part of the picture that is on screen. */
  function closeUp(unit: number, x: number, y: number, alpha: number) {
    const [sheet, sx, sy, w, h, ax, ay, ppu] = core.sprites.lower;
    const k = unit / ppu;
    const left = x - ax * k, top = y + LOWER.y * unit - ay * k;
    const x0 = Math.max(0, left), y0 = Math.max(0, top);
    const x1 = Math.min(W, left + w * k), y1 = Math.min(H, top + h * k);
    if (x1 <= x0 || y1 <= y0) return;
    canvas.touch(W / 2, H / 2, Math.max(W, H));
    const ctx = canvas.at(0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(core.images[sheet], sx + (x0 - left) / k, sy + (y0 - top) / k, (x1 - x0) / k, (y1 - y0) / k, x0, y0, x1 - x0, y1 - y0);
    ctx.globalAlpha = 1;
  }

  const stop = runScrollLoop(
    {
      section, stage, from: 0, to: FILM.length, layout, update,
      isStill: (s) => (s > 1 && s < T.land2) || s >= FILM.length,
    },
    pointer
  );
  onReady?.();
  return () => {
    stop();
    stopped = true;
    releaseSprites(core);
    releaseSprites(open);
    open = null;
  };
}
