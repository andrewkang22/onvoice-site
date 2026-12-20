/* <onvoice-desk>: a phone on a desk, taking in the room.

   A gray desk in perspective (laptop, keyboard, mouse) with one clear thing on it: an iPhone
   recording in Onvoice, its transcript filling in line by line.

   It stands alone: this one file, no libraries, no images, its styles kept to itself.
     <script src="desk.js" defer></script>
     <onvoice-desk></onvoice-desk>
   Optional: theme="light" or "dark" (otherwise it follows the system); melt, to come in close on
   the phone and let all four edges fade into the page; and lines='["First thing said.", "Then
   this."]' for other words.
   It fills the width it's given, and only runs while it's on screen. */
(() => {
  const LINES = [
    'Morning. Let\u2019s start with the beta.',
    'Can we move it to the 15th?',
    'That gives Priya time to review it.',
    'Josh, can you draft the release notes?',
    'Sure. You\u2019ll have them Thursday.',
    'We still need a venue for the offsite.',
    'I found two. I\u2019ll compare them by Friday.',
    'Great. Same time next week.',
  ];

  // ---------- The camera. On the desk, x runs right, y towards you and z up. ----------
  const TILT = 47;
  const TURN = -12;
  const FAR = 900;
  const rad = (d) => (d * Math.PI) / 180;
  const [ct, st, cz, sz] = [Math.cos(rad(TILT)), Math.sin(rad(TILT)), Math.cos(rad(TURN)), Math.sin(rad(TURN))];
  const see = ([x, y, z = 0]) => {
    const a = x * cz - y * sz;
    const b = x * sz + y * cz;
    const k = FAR / (FAR - (b * st + z * ct));
    return [a * k, (b * ct - z * st) * k];
  };

  // ---------- Shapes ----------
  // Each has its real shape (sizes in millimetres) but not one scale: the phone is the point, so
  // it's drawn large, and what's around it small.
  const size = (scale, w, d, h) => ({ w: w * scale, d: d * scale, h: h * scale });
  const LAPTOP = size(0.71, 312.6, 221.2, 15.5); // 14-inch MacBook Pro, closed
  const KEYS = size(0.58, 278.9, 114.9, 10.9); // Magic Keyboard
  const MOUSE = size(0.7, 57.1, 113.5, 21.6); // Magic Mouse
  const PHONE = { ...size(1.14, 71.9, 150, 8.75), x: 100, y: 58, turn: 5, r: 13.7, edge: 3.2 }; // iPhone 18 Pro
  const round = (w, d, r) => {
    const pts = [];
    [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([sx, sy, from]) => {
      for (let i = 0; i <= 12; i += 1) {
        const a = rad(from + (i * 90) / 12);
        pts.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (d / 2 - r) + r * Math.sin(a)]);
      }
    });
    return pts;
  };
  const put = (cx, cy, turn = 0) => {
    const c = Math.cos(rad(turn));
    const s = Math.sin(rad(turn));
    return (pts, z = 0) => pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c, z]);
  };
  const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
  const line = (pts) => `M${pts.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}Z`;
  const flat = (pts) => line(pts.map(see));
  const hull = (pts) => {
    const p = pts.map(see).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (list) => {
      const out = [];
      list.forEach((q) => {
        while (out.length > 1) {
          const [a, b] = out.slice(-2);
          if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
          out.pop();
        }
        out.push(q);
      });
      return out.slice(0, -1);
    };
    return line([...half(p), ...half(p.reverse())]);
  };
  const path = (d, fill, more = '') => `<path d="${d}" fill="${fill.startsWith('#') ? `url(${fill})` : `var(--${fill})`}" ${more}/>`;
  const rim = 'class="rim"';
  // a slab: its side (top and bottom outlines together), then its top with a lit edge
  const slab = (at, shape, lo, hi, side, top) => path(hull([...at(shape, lo), ...at(shape, hi)]), side) + path(flat(at(shape, hi)), top, rim);
  const shade = (at, shape, dx, dy, blur, o) => path(flat(at(shift(shape, dx, dy))), 'shade', `filter="url(#b${blur})" opacity="${o}"`);

  const TABLE = { y: -5, w: 452, d: 346, r: 26 };
  const desk = put(0, TABLE.y);
  const TOP = round(TABLE.w, TABLE.d, TABLE.r);

  const table = () => {
    // long legs that fade out on the way down, so where they end is never seen
    let s = '';
    [[-168, -140], [168, -140], [-168, 132], [168, 132]].forEach(([x, y]) => {
      const at = put(x, y);
      s += path(hull([...at(round(24, 24, 9), -8), ...at(round(15, 15, 6), -175)]), '#leg');
    });
    return s + slab(desk, TOP, -11, 0, '#side', '#top') + path(flat(desk(TOP)), '#sheen');
  };

  // Both keyboards are laid out alike: six rows, 14.5 keys wide, arrows in an upturned T.
  const ones = (n) => Array(n).fill(1);
  const ROWS = [[1.5, ...ones(13)], [...ones(13), 1.5], [1.5, ...ones(13)], [1.75, ...ones(11), 1.75], [2.25, ...ones(10), 2.25], [1, 1, 1, 1.25, 5, 1.25, 1]];
  const keys = (W, D, gap) => {
    const [u, v] = [W / 14.5, D / 6];
    const out = [];
    const key = (x, y, w, h) => out.push(shift(round(w * u - gap, h * v - gap, Math.min(2.4, (h * v - gap) / 2.6)), -W / 2 + (x + w / 2) * u, -D / 2 + (y + h / 2) * v));
    ROWS.forEach((row, r) => { let x = 0; row.forEach((w) => { key(x, r, w, 1); x += w; }); });
    key(11.5, 5.5, 1, 0.5); key(12.5, 5, 1, 0.5); key(12.5, 5.5, 1, 0.5); key(13.5, 5.5, 1, 0.5);
    return out;
  };

  // After a 14-inch MacBook Pro: an edge to edge display (off), a dark keyboard, a big trackpad.
  const laptop = () => {
    const [cx, cy, W, D, H, L] = [-62, -94, LAPTOP.w, LAPTOP.d, 7.8, 153];
    const at = put(cx, cy);
    const base = round(W, D, 10);
    const back = cy - D / 2 + 3;
    const lean = rad(14);
    const lid = (pts, off = 0) => pts.map(([x, v]) => [cx + x, back - v * Math.sin(lean) - off * Math.cos(lean), H + v * Math.cos(lean) - off * Math.sin(lean)]);
    const on = (w, h, r, v, fill) => path(flat(lid(shift(round(w, h, r), 0, v))), fill);
    const top = (w, d, r, y) => at(shift(round(w, d, r), 0, y), H);
    let s = shade(at, base, 5, 9, 6, 0.5) + shade(at, base, 1, 3, 2, 0.35);
    const face = shift(round(W, L, 8.4), 0, L / 2);
    s += path(hull([...lid(face), ...lid(face, 4)]), '#side') + path(flat(lid(face)), '#lid', rim);
    s += on(W - 3, L - 5, 7, L / 2 + 1.2, 'bez') + on(W - 8.4, L - 12, 4.6, L / 2 + 1.9, 'd1'); // a blank display: the phone has the only live one
    // the base, with the scoop you open it by
    s += slab(at, base, 0.8, H, '#side', '#base') + path(flat(top(W - 13, 3.4, 1.7, -D / 2 + 2.5)), 'bez', 'opacity=".7"');
    s += path(flat(top(34, 2.6, 1.3, D / 2 - 1.3)), 'well') + path(flat(top(194, 76, 3.4, -32.5)), 'keywell');
    s += path(keys(192, 74, 1.7).map((k) => flat(at(shift(k, 0, -32.5), H))).join(''), 'key');
    const holes = [];
    [-1, 1].forEach((side) => { for (let c = 0; c < 4; c += 1) for (let r = 0; r < 32; r += 1) holes.push(flat(at(shift(round(1, 1, 0.48), side * (100.6 + c * 2.2), -69 + r * 2.36), H))); });
    return s + path(holes.join(''), 'well') + path(flat(top(92, 56, 4.4, 39.6)), 'pad', rim);
  };

  // After a Magic Keyboard: a thin wedge of metal, higher at the back, its white keys out to the edge.
  const keyboard = () => {
    const at = put(-64, 62, -2);
    const body = round(KEYS.w, KEYS.d, 6.4);
    const rise = (pts, lift) => at(pts).map(([x, y], i) => [x, y, 4.4 - pts[i][1] * 0.059 + lift]);
    let s = shade(at, body, 4, 7, 4, 0.5) + shade(at, body, 1, 2.5, 2, 0.35);
    s += path(hull([...at(body, 0.6), ...rise(body, 0)]), '#side') + path(flat(rise(body, 0)), '#alu', rim);
    keys(KEYS.w - 4.4, KEYS.d - 4.4, 1.7).forEach((k) => { s += path(hull([...rise(k, 0), ...rise(k, 0.9)]), 'capside') + path(flat(rise(k, 0.9)), '#cap', 'class="rim thin"'); });
    return s;
  };

  // After a Magic Mouse: long and low, one unbroken white shell arching over a metal foot.
  const mouse = () => {
    const at = put(184, 66, 7);
    const [a, b] = [MOUSE.w / 2, MOUSE.d / 2];
    const rimline = Array.from({ length: 72 }, (_, i) => {
      const [c, s] = [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)];
      return [a * Math.sign(c) * Math.abs(c) ** (2 / 2.7), b * Math.sign(s) * Math.abs(s) ** (2 / 2.7)];
    });
    const lift = ([x, y], k) => {
      const arch = Math.max(0, 1 - (y / b) ** 2);
      return 2 + 4 * arch + ((MOUSE.h - 2) * arch ** 0.6 - 4 * arch) * (1 - k * k);
    };
    const shell = [];
    for (let k = 0; k <= 10; k += 1) rimline.forEach((p) => { const q = [p[0] * (k / 10), p[1]]; shell.push(...at([q], lift(q, k / 10))); });
    const foot = rimline.map(([x, y]) => [x * 0.95, y * 0.97]);
    const crown = (w, d, y) => { const pts = shift(round(w, d, w / 2.02), 0, y); return at(pts).map(([x, z], i) => [x, z, lift(pts[i], 0)]); };
    return shade(at, rimline, 5, 8, 4, 0.5) + shade(at, rimline, 1, 3, 2, 0.4)
      + path(hull([...at(foot, 0.4), ...shell]), '#foot') + path(hull(shell), '#mouse', rim)
      + path(flat(crown(16, 54, -8)), 'glow', 'filter="url(#b4)" opacity=".8"');
  };

  const phone = () => {
    const at = put(PHONE.x, PHONE.y, PHONE.turn);
    const body = round(PHONE.w, PHONE.d, PHONE.r);
    const inner = round(PHONE.w - 1.2, PHONE.d - 1.2, PHONE.r - 0.6);
    return shade(at, body, 7, 12, 6, 0.75) + shade(at, body, 1, 4, 2, 0.6)
      + path(hull([...at(body, 1), ...at(body, PHONE.h)]), '#frame') + path(flat(at(body, PHONE.h)), '#bezel') + path(flat(at(inner, PHONE.h)), 'black');
  };

  const grad = (id, x2, y2, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="var(--${c})" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const DEFS = `<defs>${[2, 4, 6, 20].map((n) => `<filter id="b${n}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('')}
    ${grad('top', 0.25, 1, [0, 't1'], [1, 't2'])}${grad('sheen', 1, 0.5, [0, 'glow', 0.75], [0.5, 'glow', 0], [1, 'glow', 0])}${grad('side', 0, 1, [0, 's1'], [1, 's2'])}
    ${grad('leg', 0, 1, [0, 'leg'], [0.3, 'leg', 0.8], [0.85, 'leg', 0])}${grad('lid', 0, 1, [0, 'm1'], [1, 'm2'])}${grad('base', 0.3, 1, [0, 'm2'], [1, 'm1'])}
    ${grad('cap', 0, 1, [0, 'capc'], [1, 'glow'])}${grad('alu', 0.2, 1, [0, 'd1'], [1, 'm2'])}${grad('foot', 1, 0, [0, 's2'], [0.5, 's1'], [1, 's2'])}${grad('mouse', 0.5, 1, [0, 'glow'], [0.6, 'm1'], [1, 'm2'])}${grad('frame', 1, 0, [0, 'f1'], [0.5, 'f2'], [1, 'f1'])}${grad('bezel', 1, 1, [0, 'f3'], [0.5, 'f1'], [1, 'f3'])}</defs>`;
  const BOX = [-310, -310, 620, 580];
  const [LOOKX, LOOKY] = see([PHONE.x, PHONE.y, PHONE.h]).map((n) => n.toFixed(1)); // where the phone is in view
  const svg = (name, inner) => `<svg class="${name}" viewBox="${BOX.join(' ')}" aria-hidden="true">${DEFS}${inner}</svg>`;

  // ---------- Styles. "u" is a unit on the desk, "p" a point on the phone's screen. ----------
  const DARK = `
    --t1: #2c3233; --t2: #222829; --s1: #1b2021; --s2: #14191a; --m1: #3c4445; --m2: #323939; --d1: #262c2d; --d2: #1d2223;
    --well: #252b2c; --capside: #23292a; --capc: #3a4243; --pad: #384041;
    --glow: #566162; --leg: #333c3d; --shade: #000; --rim: rgba(255, 255, 255, .13); --f1: #020303; --f2: #1c2123; --f3: #596467; --bez: #141819; --keywell: #171b1c; --key: #262c2d;
    --screenbg: #0f1415; --text: #eef2f2; --text2: #94a1a2; --teal: #3ccfe4; --card: #1a2021; --edge: rgba(255, 255, 255, .1); --fill: #2a3132; --btn: #eef2f2; --onbtn: #0f1617;`;
  const CSS = `
  :host { display: block; container-type: inline-size;
    --t1: #f4f6f6; --t2: #e2e7e7; --s1: #d8dede; --s2: #c4cccd; --m1: #f1f3f3; --m2: #dde2e3; --d1: #cfd6d7; --d2: #bfc8c9;
    --well: #cdd4d5; --capside: #c3cbcc; --capc: #f1f4f4; --pad: #e4e9e9;
    --glow: #fff; --leg: #a9b4b6; --shade: #5f7072; --rim: rgba(255, 255, 255, .85); --f1: #08090a; --f2: #2a2f31; --f3: #3b4244; --bez: #939ea0; --keywell: #a9b3b5; --key: #bcc5c7; --black: #060809;
    --screenbg: #fff; --text: #0f1617; --text2: #69777a; --teal: #00788a; --card: #fff; --edge: rgba(15, 40, 44, .11); --fill: #dfe6e7; --btn: #141b1c; --onbtn: #fff; }
  @media (prefers-color-scheme: dark) { :host(:not([theme="light"])) { ${DARK} } }
  :host([theme="dark"]) { ${DARK} }
  .room { --wide: 548; --at: 20; --u: min(calc(100cqw / var(--wide)), max(calc(96svh / 446), 1.75px)); position: relative; height: 446u; overflow: hidden;
    -webkit-mask: linear-gradient(#000 calc(100% - 40u), transparent); mask: linear-gradient(#000 calc(100% - 40u), transparent); }
  .desk { position: absolute; left: calc(50% - var(--at) * var(--u)); top: 256u; width: 0; height: 0; }
  svg { position: absolute; left: ${BOX[0]}u; top: ${BOX[1]}u; width: ${BOX[2]}u; height: ${BOX[3]}u; }
  /* --desk-fade and --phone-fade, set on the element, let the page behind show through */
  .grays, .phone { position: absolute; left: 0; top: 0; }
  .grays { opacity: var(--desk-fade, 1); }
  .phone { opacity: var(--phone-fade, 1); }
  .rim { stroke: var(--rim); stroke-width: .55; stroke-linejoin: round; }
  .thin { stroke-width: .3; }
  .on { position: absolute; left: 0; top: 0; transform-origin: 0 0; --eye: perspective(${FAR}u) rotateX(${TILT}deg) rotateZ(${TURN}deg); }
  /* drawn at twice its size and halved by the camera, so its small type stays sharp */
  .screen { will-change: transform; --p: calc(2 * ${(PHONE.w - PHONE.edge * 2) / 390} * var(--u)); width: 390p; height: ${(PHONE.d - PHONE.edge * 2) / ((PHONE.w - PHONE.edge * 2) / 390)}p; border: 7p solid #060809; border-radius: 59p; overflow: hidden; background: var(--screenbg); color: var(--text);
    transform: var(--eye) translate3d(${PHONE.x}u, ${PHONE.y}u, ${PHONE.h}u) rotateZ(${PHONE.turn}deg) scale(.5) translate(-50%, -50%); font-family: "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  .bar { position: absolute; inset: 0 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 19p 32p 0 48p; font-size: 17p; font-weight: 600; }
  .bar i { width: 27p; height: 13p; border-radius: 4p; background: currentColor; }
  .isle { position: absolute; left: 50%; top: 12p; width: 122p; height: 35p; margin-left: -61p; border-radius: 18p; background: #000; }
  .isle::after { content: ""; position: absolute; right: 13p; top: 13p; width: 9p; height: 9p; border-radius: 50%; background: #ff9f0a; }
  .said { position: absolute; inset: 66p 0 222p; overflow: hidden; -webkit-mask: linear-gradient(transparent, #000 70p); mask: linear-gradient(transparent, #000 70p); }
  .said div { position: absolute; inset: 56p 22p auto; transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
  .said p { margin: 0 0 18p; font-size: 34p; line-height: 41p; font-weight: 600; letter-spacing: -.02em; color: var(--text2); transition: color .6s, opacity .5s; }
  .said p:last-child { color: var(--text); }
  .said span { opacity: 0; color: var(--teal); transition: opacity .28s, color .7s; }
  .said .is-in { opacity: 1; }
  .said .is-sure { color: inherit; }
  .said .is-gone { opacity: 0; }
  .dock { position: absolute; inset: auto 12p 34p; height: 178p; border-radius: 34p; background: var(--card); border: 1.2p solid var(--edge); box-shadow: 0 8p 30p rgba(15, 40, 44, .09); }
  .now { display: flex; justify-content: center; align-items: center; gap: 9p; margin: 20p 0 0; font-size: 17p; color: var(--text2); font-variant-numeric: tabular-nums; }
  .now::before { content: ""; width: 9p; height: 9p; border-radius: 50%; background: var(--teal); }
  .wave { display: flex; justify-content: center; align-items: center; gap: 5p; height: 44p; margin: 3p 0 7p; }
  .wave i { width: 4p; height: 34p; border-radius: 2p; background: var(--teal); transform: scaleY(.16); }
  .is-heard .wave i { animation: wave var(--t) ease-in-out infinite alternate; }
  @keyframes wave { from { transform: scaleY(.16); } to { transform: scaleY(var(--s)); } }
  .stop { display: flex; justify-content: center; align-items: center; gap: 10p; height: 62p; margin: 0 14p; border-radius: 31p; background: var(--btn); color: var(--onbtn); font-size: 19p; font-weight: 600; }
  .stop::before { content: ""; width: 13p; height: 13p; border-radius: 3p; background: currentColor; }
  .home { position: absolute; left: 50%; bottom: 10p; width: 138p; height: 5p; margin-left: -69p; border-radius: 3p; background: var(--text); }

  /* Narrow: come in closer, on the phone. */
  @container (max-width: 560px) { .room { --wide: 290; --at: 84; } }
  /* melt: in close, the phone a little right of the middle, and everything gone by the edges */
  :host([melt]) .room { --u: calc(100cqw / 455); height: 380u;
    --ease: transparent 1%, rgba(0, 0, 0, .12) 7%, rgba(0, 0, 0, .5) 15%, rgba(0, 0, 0, .88) 23%, #000 30%;
    -webkit-mask: linear-gradient(90deg, var(--ease), #000 80%, rgba(0, 0, 0, .86) 85%, rgba(0, 0, 0, .5) 90%, rgba(0, 0, 0, .12) 95%, transparent 99%), linear-gradient(var(--ease), #000 79%, rgba(0, 0, 0, .86) 83%, rgba(0, 0, 0, .5) 88.5%, rgba(0, 0, 0, .12) 94%, transparent 99%); -webkit-mask-composite: source-in;
    mask: linear-gradient(90deg, var(--ease), #000 80%, rgba(0, 0, 0, .86) 85%, rgba(0, 0, 0, .5) 90%, rgba(0, 0, 0, .12) 95%, transparent 99%), linear-gradient(var(--ease), #000 79%, rgba(0, 0, 0, .86) 83%, rgba(0, 0, 0, .5) 88.5%, rgba(0, 0, 0, .12) 94%, transparent 99%); mask-composite: intersect; }
  :host([melt]) .desk { left: calc(63% - ${LOOKX} * var(--u)); top: calc(60% - ${LOOKY} * var(--u)); }
  @container (max-width: 480px) { :host([melt]) .room { --u: calc(100cqw / 310); height: 330u; } :host([melt]) .desk { left: calc(57% - ${LOOKX} * var(--u)); } }
  :host(:not([running])) * { animation-play-state: paused !important; }
  @media (prefers-reduced-motion: reduce) { .wave i { animation: none !important; transform: scaleY(var(--s)); } }
  `.replace(/(-?[\d.]+)([up])(?=[\s;,)])/g, 'calc($1 * var(--$2))');

  const wave = Array.from({ length: 26 }, (_, i) => `<i style="--s:${(0.22 + 0.74 * Math.abs(Math.sin(i * 1.9) * Math.sin((Math.PI * (i + 1)) / 27))).toFixed(2)};--t:${380 + ((i * 137) % 330)}ms"></i>`).join('');
  const HTML = `<style>${CSS}</style><div class="room"><div class="desk"><div class="grays">${svg('table', table())}${svg('things', laptop() + keyboard() + mouse())}</div>
    <div class="phone">${svg('body', phone())}<div class="on screen"><div class="said"><div></div></div><div class="bar"><b>9:42</b><i></i></div><div class="isle"></div>
    <div class="dock"><p class="now">Listening \u00b7 0:00</p><div class="wave">${wave}</div><div class="stop">Stop</div></div><div class="home"></div></div></div></div></div>`;

  class OnvoiceDesk extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) { this.watch.observe(this); return; }
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = HTML.replace(/var\(--cap\)/g, 'var(--capc)');
      if (!this.hasAttribute('role')) this.setAttribute('role', 'img');
      if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'An iPhone on a desk, beside a laptop, a keyboard and a mouse. Onvoice is recording on it, and what\u2019s said in the room appears on its screen line by line.');
      this.page = root.querySelector('.said div');
      this.hole = root.querySelector('.said');
      this.dock = root.querySelector('.dock');
      this.clock = root.querySelector('.now');
      try { this.lines = JSON.parse(this.getAttribute('lines')) || LINES; } catch (e) { this.lines = LINES; }
      this.sec = 0;
      this.resume = [];
      this.watch = new IntersectionObserver(([e]) => { if (this.still) this.follow(); else this.run(e.isIntersecting); });
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.lines.slice(0, 5).forEach((l) => { this.say(l).forEach((w) => { w.className = 'is-in is-sure'; }); });
        this.tick(24);
        this.follow();
        this.still = true;
        this.watch.observe(this);
        return;
      }
      this.watch.observe(this);
      this.talk();
    }

    disconnectedCallback() { this.watch.disconnect(); this.run(false); }

    run(on) {
      if (on === this.on) return;
      this.on = on;
      this.toggleAttribute('running', on);
      clearInterval(this.beat);
      if (!on) return;
      this.beat = setInterval(() => this.tick(this.sec + 1), 1000);
      this.resume.splice(0).forEach((go) => go());
    }

    // a wait that holds while the scene is off screen
    async wait(ms) {
      await new Promise((go) => { setTimeout(go, ms); });
      if (!this.on) await new Promise((go) => { this.resume.push(go); });
    }

    tick(s) {
      this.sec = s;
      this.clock.textContent = `Listening \u00b7 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    say(text) {
      const p = document.createElement('p');
      const words = text.split(' ').map((w) => {
        const span = document.createElement('span');
        span.textContent = w;
        p.append(span, ' ');
        return span;
      });
      this.page.append(p);
      return words;
    }

    // keep the newest line in view; whole lines only, measured on the page, not through the camera
    follow() {
      const last = this.page.lastElementChild;
      const over = this.page.offsetTop + last.offsetTop + last.offsetHeight - this.hole.clientHeight;
      this.page.style.transform = `translateY(${(-100 * Math.max(0, over)) / (this.page.offsetHeight || 1)}%)`;
    }

    async talk() {
      await this.wait(500);
      for (;;) {
        for (const text of this.lines) {
          const words = this.say(text);
          this.follow();
          this.dock.classList.add('is-heard');
          for (const [i, w] of words.entries()) {
            w.classList.add('is-in');
            if (i > 1) words[i - 2].classList.add('is-sure');
            await this.wait(130 + w.textContent.length * 24);
          }
          await this.wait(260);
          words.forEach((w) => w.classList.add('is-sure'));
          this.dock.classList.remove('is-heard');
          await this.wait(820);
        }
        await this.wait(1600);
        [...this.page.children].forEach((p) => p.classList.add('is-gone'));
        await this.wait(600);
        this.page.textContent = '';
        this.page.style.transform = '';
      }
    }
  }
  if (!customElements.get('onvoice-desk')) customElements.define('onvoice-desk', OnvoiceDesk);
})();
