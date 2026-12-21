// Where "Get started on iPhone" goes: the App Store or TestFlight link. There isn't one yet, so
// while this is empty the buttons keep their placeholder link, which goes nowhere.
const GET_IPHONE = '/pilot';
if (GET_IPHONE) document.querySelectorAll('[data-get-iphone]').forEach((a) => (a.href = GET_IPHONE));

// Where "Join the pilot" goes: a signup form, a TestFlight link, or a mailto: address.
// While it's empty, the buttons scroll to the pilot section, which says invites go out by hand.
const PILOT_URL = '';

const root = document.documentElement;
root.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Pilot links ----------
if (PILOT_URL) {
  document.querySelectorAll('[data-pilot]').forEach((a) => {
    a.href = PILOT_URL;
    a.hidden = false;
    if (/^https?:/.test(PILOT_URL)) a.rel = 'noopener';
  });
  document.querySelectorAll('[data-pilot-note]').forEach((n) => (n.hidden = true));
}

// ---------- Nav hairline once the page has moved ----------
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---------- Home: the greeting leaves, the phone clears ----------
// --gone goes 0 to 1 as the greeting scrolls off. --veil goes 1 to 0 as the foot of the phone
// comes up into view, and takes the blur with it.
const hello = document.getElementById('hello');
if (hello) {
  const title = document.getElementById('helloTitle');
  const phone = document.getElementById('helloPhone');
  const veil = document.getElementById('veil');
  const clamp = (n) => Math.min(Math.max(n, 0), 1);
  let queued = false;
  const paint = () => {
    queued = false;
    const y = window.scrollY;
    // Version B's keeps its full colour until it's on its way out.
    const keep = hello.querySelector('.hello__first') ? 0.4 : 0;
    title.style.setProperty('--gone', clamp((y / title.offsetHeight - keep) / 0.45).toFixed(3));
    hello.classList.toggle('is-scrolled', y > 8);
    if (!veil) return;
    const box = phone.getBoundingClientRect();
    const from = Math.max(0, box.top + y - window.innerHeight); // where the phone first shows
    const hidden = box.bottom + y + 24 - window.innerHeight;
    const showing = clamp((window.innerHeight - box.top) / (window.innerHeight * 0.3));
    const left = hidden > from ? showing * clamp(1 - (y - from) / (hidden - from)) : 0;
    veil.style.setProperty('--veil', left.toFixed(3));
    veil.hidden = left === 0;
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  };
  paint();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if (document.fonts) document.fonts.ready.then(queue);

  // The row of screens: the two round buttons move it by one phone.
  const rail = document.getElementById('rail');
  const go = [...document.querySelectorAll('[data-go]')];
  const ends = () => {
    go[0].disabled = rail.scrollLeft < 8;
    go[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  };
  go.forEach((b) => b.addEventListener('click', () => {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({ left: step * Number(b.dataset.go), behavior: reduceMotion ? 'auto' : 'smooth' });
  }));
  rail.addEventListener('scroll', ends, { passive: true });
  window.addEventListener('resize', ends);
  ends();
}

// ---------- Home: the camera moves over the desk, down onto the phone ----------
// On wide screens, as the page scrolls, the hero's whole desk scene drops down into the middle of
// the frame and grows, staying in view, while the camera swings up over the desk until it looks
// straight down on the phone. The phone lands on the spot held still below the hero, and the scene
// stays there while the arrows bring in what's said around it; then it fades as the page goes on.
// Measured once at rest; until the spot is held still, the page and it move together.
const liftDesk = document.querySelector('.desk--hero');
const liftPhone = document.querySelector('#held .spot');
if (hello && liftDesk && liftPhone && !reduceMotion) {
  const held = document.getElementById('held');
  const track = document.getElementById('helloPhone');
  const wide = window.matchMedia('(min-width: 981px) and (min-height: 481px)');
  const unit = (n) => Math.min(Math.max(n, 0), 1);
  const smooth = (n) => n * n * (3 - 2 * n);
  const TILT = 47;
  const TURN = -12;
  const UPRIGHT = -5; // the phone lies turned 5° on the desk, so this has it square to the frame
  const lift = {};
  let queued = false;

  const rest = () => {
    liftDesk.style.transform = '';
    liftDesk.style.opacity = '';
    liftDesk.style.visibility = '';
    liftDesk.style.transformOrigin = '';
    ['position', 'top', 'left', 'width'].forEach((k) => { liftDesk.style[k] = ''; });
    lift.holding = false;
    liftDesk.style.removeProperty('--desk-fade');
    liftDesk.style.removeProperty('--phone-fade');
    hello.style.removeProperty('--lift');
    liftDesk.removeAttribute('lifting');
    if (liftDesk.aim) liftDesk.aim(TILT, TURN);
  };

  const measure = () => {
    root.classList.toggle('is-lift', wide.matches);
    rest();
    lift.on = false;
    if (!wide.matches || !liftDesk.aim) return;
    const screen = liftDesk.shadowRoot && liftDesk.shadowRoot.querySelector('.screen');
    if (!screen) return;
    const y = window.scrollY;
    const box = liftDesk.getBoundingClientRect();
    // How big the phone's screen is from straight above, with the scene at its own size.
    liftDesk.aim(0, UPRIGHT);
    const top = screen.getBoundingClientRect();
    liftDesk.aim(TILT, TURN);
    const now = screen.getBoundingClientRect();
    if (!top.width || !box.width) return;
    // The phone keeps its spot in the scene whichever way the camera looks; grow and move about it.
    lift.ax = now.left + now.width / 2 - box.left;
    lift.ay = now.top + now.height / 2 - box.top;
    lift.from = [now.left + now.width / 2, now.top + now.height / 2 + y]; // on the page
    // Where the spot is held still, how far the page goes before then, and how long it's held.
    // The spot is a phone's size; the scene's screen is matched to the glass in it.
    const g = liftPhone.getBoundingClientRect();
    const trackBox = track.getBoundingClientRect();
    const trackTop = trackBox.top + y;
    const stick = parseFloat(getComputedStyle(held).top) || 0;
    lift.far = trackTop - stick;
    lift.hold = Math.max(0, trackBox.height - held.getBoundingClientRect().height);
    lift.leave = window.innerHeight * 0.35;
    if (lift.far < 40 || !g.width) return;
    lift.to = [g.left + g.width / 2, stick + (g.top - held.getBoundingClientRect().top) + g.height / 2]; // on screen
    lift.grow = (g.width * 402) / 426 / top.width;
    // While the spot is held still, the scene is pinned to the screen (position: fixed) with one
    // transform that doesn't change, so nothing moves under the arrows as the page scrolls.
    lift.pin = {
      top: `${(box.top + y + box.height / 2 - lift.far).toFixed(2)}px`,
      left: `${box.left.toFixed(2)}px`,
      width: `${box.width.toFixed(2)}px`,
      transform: `translateY(-50%) translate(${(lift.to[0] - lift.from[0]).toFixed(2)}px, ${(lift.to[1] - lift.from[1] + lift.far).toFixed(2)}px) scale(${lift.grow.toFixed(4)})`,
    };
    liftDesk.style.transformOrigin = `${lift.ax}px ${lift.ay}px`;
    // In the hero the scene is see-through behind the words; it comes up to full as it comes forward.
    const css = getComputedStyle(liftDesk);
    lift.desk = parseFloat(css.getPropertyValue('--desk-fade')) || 1;
    lift.phone = parseFloat(css.getPropertyValue('--phone-fade')) || 1;
    lift.on = true;
    lift.drawn = -1;
    paint();
  };

  const paint = () => {
    queued = false;
    if (!lift.on) return;
    const y = window.scrollY;
    const t = unit(y / lift.far);
    const e = smooth(t);
    // The camera turns over a little behind the move, so it reads as the scene coming to you first.
    const c = smooth(unit((t - 0.08) / 0.84));
    if (Math.abs(c - lift.drawn) > 0.006 || t === 0 || t === 1) {
      lift.drawn = c;
      liftDesk.aim(TILT * (1 - c), TURN + (UPRIGHT - TURN) * c, c > 0 && c < 1);
    }
    // Where the phone is wanted on screen, and where the page alone would have put it. Once the
    // spot is let go, the scene goes up with the page.
    const gone = Math.max(0, y - lift.far - lift.hold);
    const x = lift.from[0] + (lift.to[0] - lift.from[0]) * e;
    const wantY = lift.from[1] + (lift.to[1] - lift.from[1]) * e - gone;
    const dx = x - lift.from[0];
    const dy = wantY - (lift.from[1] - y);
    const grow = 1 + (lift.grow - 1) * e;
    const holding = t >= 1 && gone === 0;
    if (holding !== lift.holding) {
      lift.holding = holding;
      ['position', 'top', 'left', 'width'].forEach((k) => { liftDesk.style[k] = holding ? (k === 'position' ? 'fixed' : lift.pin[k]) : ''; });
    }
    // (it keeps the stylesheet's translateY(-50%), which centres it on its spot in the hero)
    if (holding) liftDesk.style.transform = lift.pin.transform;
    else liftDesk.style.transform = t === 0 ? '' : `translateY(-50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${grow.toFixed(4)})`;
    // Once the phone is in place, the desk around it fades back, so the phone and the arrows stand alone.
    const settled = smooth(unit((y - lift.far) / (window.innerHeight * 0.3)));
    liftDesk.style.setProperty('--desk-fade', ((lift.desk + (1 - lift.desk) * e) * (1 - 0.75 * settled)).toFixed(3));
    liftDesk.style.setProperty('--phone-fade', (lift.phone + (1 - lift.phone) * e).toFixed(3));
    hello.style.setProperty('--lift', e.toFixed(3));
    liftDesk.toggleAttribute('lifting', t > 0);
    // As the page goes on, it fades.
    const out = smooth(unit(gone / lift.leave));
    liftDesk.style.opacity = out ? (1 - out).toFixed(3) : '';
    liftDesk.style.visibility = out >= 1 ? 'hidden' : '';
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  };
  measure();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
}

// ---------- Home: what's said around the phone ----------
// Arrows carry it in. Each one flies from its few words, loops the loop, bounces off the phone
// and is pulled in after; then the next words come, with a new path.
const drift = document.getElementById('drift');
if (drift) {
  const ROOM = ['“Can we move the beta to the 15th?”', '“Lunch Friday, at noon?”', '“Josh, can you draft the release notes?”', '“I found two venues”'];
  const YOU = ['“Hey Onvoice, put that on my calendar”', '“Remind me at three to call Mom”', '“Hey Onvoice, remind me Thursday”', '“Make a doc of what we decided”'];
  const STEPS = 110;
  const LIFE = { draw: 0.3, land: 1.8, leave: 4.4, gone: 5.3, next: 5.8 }; // seconds
  const phoneEl = drift.parentElement.querySelector('.iph');
  const track = phoneEl.closest('.hello__phone');
  const pin = document.getElementById('held'); // version B: the phone holds still in here
  const note = document.getElementById('heldNote'); // said once the arrows are all in
  const NS = 'http://www.w3.org/2000/svg';
  const svg = drift.appendChild(document.createElementNS(NS, 'svg'));
  const between = (a, b) => a + Math.random() * (b - a);
  const unit = (n) => Math.min(Math.max(n, 0), 1);
  const smooth = (n) => n * n * (3 - 2 * n);
  const box = {};

  // side: -1 left, 1 right. y: how far down the phone. at: where in its life it starts.
  const arrows = [
    { side: -1, y: 0.03, inset: 0, at: 1.2, said: 0 },
    { side: 1, y: 0.09, inset: 0.1, at: 0, said: 0 },
    { side: -1, y: 0.35, inset: 0.16, at: -1.6, said: 2 },
    { side: 1, y: 0.42, inset: 0, at: -2.9, said: 2 },
  ].map((a) => {
    const path = svg.appendChild(document.createElementNS(NS, 'path'));
    const words = drift.appendChild(document.createElement('p'));
    return { ...a, path, words, t: a.at, phase: between(0, 6) };
  });

  const measure = () => {
    const d = drift.getBoundingClientRect();
    const p = phoneEl.getBoundingClientRect();
    box.w = d.width;
    box.left = p.left - d.left;
    box.right = p.right - d.left;
    box.pw = p.width;
    box.h = p.height;
    // With the phone off to the right, there's less room on that side and text under the other.
    const aside = hello.classList.contains('hello--side') && box.left > box.w - box.right + 60;
    const gap = box.w - box.right;
    box.over = pin ? window.matchMedia('(max-width: 980px)').matches : Math.min(box.left, gap) < (aside ? 150 : 200);
    const edge = Math.max(box.w < 720 ? 20 : 40, (box.w - 1160) / 2);
    box.edge = aside ? { '-1': Math.max(40, box.left - 360), 1: Math.max(24, gap - 230) } : { '-1': edge, 1: edge };
    arrows.forEach((a, i) => { a.down = aside ? [0.12, 0.06, Math.max(0.4, 0.12 + 200 / box.h), 0.46][i] : a.y + (pin ? 0.11 : 0); });
    track.classList.toggle('is-over', box.over);
    arrows.forEach(place);
  };

  // Where an arrow's words sit, and the two ends of its path.
  function place(a, i) {
    a.off = box.over && i > 1;
    a.words.hidden = a.off;
    if (a.off) { a.path.setAttribute('d', ''); return; }
    a.words.textContent = (a.side < 0 ? ROOM : YOU)[a.said % 4];
    const edge = box.edge[a.side];
    const room = box.over ? box.w / 2 - edge - 12 : (a.side < 0 ? box.left : box.w - box.right) - edge;
    a.room = room;
    a.words.style.maxWidth = `${box.over ? Math.min(pin ? 200 : 150, room) : Math.min(200, room * 0.72)}px`;
    const w = a.words.offsetWidth;
    const h = a.words.offsetHeight;
    const out = edge + (box.over ? 0 : room * a.inset * 0.6);
    const x = a.side < 0 ? out : box.w - out - w;
    const y = box.over ? (pin ? -124 : -148) + (a.side > 0 ? 8 : 0) : box.h * a.down;
    a.words.style.transform = `translate(${x}px, ${y}px)`;
    if (box.over) {
      a.from = [x + w * (a.side < 0 ? 0.28 : 0.72), y + h + 8];
      a.to = [box.w / 2 + a.side * box.pw * 0.17, -10];
    } else {
      a.from = [x + w * (a.side < 0 ? 0.34 : 0.66), y + h + 10];
      a.to = [a.side < 0 ? box.left - 12 : box.right + 12, y + h + Math.min(96, 40 + room * 0.16)];
    }
  }

  // A new flight: a wider or tighter loop, over or under, now and then two.
  function vary(a) {
    const twice = !box.over && a.room > 280 && Math.random() < 0.34;
    a.loop = { turns: twice ? 2 : 1, size: twice ? between(0.66, 0.8) : between(0.88, 1.18), mid: between(0.42, 0.56), over: box.h < 720 || Math.random() < 0.72 ? 1 : -1, sag: between(0.6, 1.25) };
  }

  function draw(a) {
    if (a.off) return;
    const { t, phase, loop } = a;
    const [ax, ay] = a.from;
    let [bx, by] = a.to;
    const far = Math.hypot(bx - ax, by - ay);
    const landed = Math.max(0, t - LIFE.land);
    const hop = t > LIFE.land ? Math.min(24, far * 0.1) * Math.exp(-2.4 * landed) * Math.abs(Math.sin(8.5 * landed)) : 0;
    const bob = Math.sin(t * 2.1 + phase);
    if (box.over) { bx += 3 * bob; by -= hop; } else { by += 5 * bob; bx += a.side * hop; }
    const sway = Math.sin(t * 1.5 + phase * 2) * far * 0.05;
    const c1 = box.over ? [ax, ay + 34 + sway] : [ax + (bx - ax) * 0.08, ay + far * 0.3 * loop.sag + sway];
    const c2 = box.over ? [bx, by - 46] : [bx - (bx - ax) * 0.5, by + far * 0.1 * loop.sag - sway];
    const curve = (s) => {
      const q = 1 - s;
      return [0, 1].map((k) => q * q * q * [ax, ay][k] + 3 * q * q * s * c1[k] + 3 * q * s * s * c2[k] + s * s * s * [bx, by][k]);
    };
    // The loop turns about the way the path is heading, and the path creeps on while it does.
    const creep = loop.turns === 2 ? 0.3 : 0.14;
    const s0 = loop.mid - creep / 2;
    const p0 = curve(loop.mid - 0.04);
    const p1 = curve(loop.mid + 0.04);
    const n = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const along = [(p1[0] - p0[0]) / n, (p1[1] - p0[1]) / n];
    const up = [along[1], -along[0]].map((v) => v * -a.side * loop.over);
    let r = Math.min(Math.max(far * 0.115, 12), box.over ? 15 : 34) * loop.size * (1 + 0.13 * Math.sin(t * 2.6 + phase));
    // Held still, a loop that ran up into its own words would stay there, so it keeps below them.
    if (pin && up[1] < -0.2) r = Math.min(r, Math.max(7, (Math.min(p0[1], p1[1]) - ay + 4) / (2 * -up[1])));
    const pts = [];
    const run = [0];
    for (let i = 0; i <= STEPS; i++) {
      const s = i / STEPS;
      const u = unit((s - 0.25) / 0.5);
      const at = s < 0.25 ? (s / 0.25) * s0 : s > 0.75 ? s0 + creep + ((s - 0.75) / 0.25) * (1 - s0 - creep) : s0 + creep * u;
      const turn = 2 * Math.PI * loop.turns * (loop.turns === 2 ? u : smooth(u));
      const [x, y] = curve(at);
      const f = r * Math.sin(turn);
      const g = r * (1 - Math.cos(turn));
      pts.push([x + along[0] * f + up[0] * g, y + along[1] * f + up[1] * g]);
      if (i) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const head = smooth(unit((t - LIFE.draw) / (LIFE.land - LIFE.draw))) * run[STEPS];
    const tail = unit((t - LIFE.leave) / (LIFE.gone - LIFE.leave)) ** 2 * run[STEPS];
    if (head < 3 || tail > run[STEPS] - 16) { a.path.setAttribute('d', ''); return; }
    const point = (len) => {
      let i = 1;
      while (i < STEPS && run[i] < len) i++;
      const k = unit((len - run[i - 1]) / (run[i] - run[i - 1] || 1));
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    };
    const line = [point(tail), ...pts.filter((_, i) => run[i] > tail && run[i] < head), point(head)];
    const tip = line[line.length - 1];
    const back = point(Math.max(0, head - 7));
    const heading = Math.atan2(tip[1] - back[1], tip[0] - back[0]);
    const barb = (turn) => `${(tip[0] - 11 * Math.cos(heading + turn)).toFixed(1)} ${(tip[1] - 11 * Math.sin(heading + turn)).toFixed(1)}`;
    const end = `${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
    a.path.setAttribute('d', `M${line.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}M${barb(0.55)}L${end}L${barb(-0.55)}`);
  }

  measure();
  arrows.forEach(vary);
  // Once the phone is pinned, the scroll draws the arrows, one after the other: each stays put when
  // you stop, and goes back as you go back.
  if (pin) {
    let frame = 0;
    const aim = (i) => {
      const past = (parseFloat(getComputedStyle(pin).top) || 0) - track.getBoundingClientRect().top;
      const lead = box.over ? 150 : 0; // above the phone, the last of the words has to pass first
      const all = Math.max(1, track.offsetHeight - pin.offsetHeight - lead);
      const [from, step, long] = box.over ? [0.03, 0.4, 0.46] : [0.03, 0.19, 0.28];
      return unit(((past - lead) / all - from - i * step) / long) * (LIFE.land + 1.4);
    };
    const follow = (jump) => {
      frame = 0;
      let moving = false;
      arrows.forEach((a, i) => {
        const off = aim(i) - a.t;
        a.t = jump || Math.abs(off) < 0.004 ? a.t + off : a.t + off * 0.2;
        if (a.t !== aim(i)) moving = true;
        a.words.classList.toggle('is-on', a.t > 0.02);
        draw(a);
      });
      if (note) note.classList.toggle('is-on', arrows[arrows.length - 1].t > LIFE.land);
      if (moving) frame = requestAnimationFrame(() => follow());
    };
    const onMove = () => { if (reduceMotion) follow(true); else if (!frame) frame = requestAnimationFrame(() => follow()); };
    const fit = () => { measure(); follow(true); };
    arrows.forEach((a) => { a.t = 0; });
    fit();
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
  } else if (reduceMotion) {
    const pose = () => { measure(); arrows.forEach((a) => { a.t = 3.4; a.words.classList.add('is-on'); draw(a); }); };
    pose();
    window.addEventListener('resize', pose);
    if (document.fonts) document.fonts.ready.then(pose);
  } else {
    let last = 0;
    let frame = 0;
    const step = (now) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      arrows.forEach((a, i) => {
        a.t += dt;
        if (a.t > LIFE.next) {
          a.t = 0;
          a.said += 1;
          vary(a);
          place(a, i);
        }
        a.words.classList.toggle('is-on', a.t > 0 && a.t < LIFE.leave + 0.35);
        draw(a);
      });
      frame = requestAnimationFrame(step);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (!e.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }).observe(drift);
    window.addEventListener('resize', measure);
    if (document.fonts) document.fonts.ready.then(measure);
  }
}

// ---------- Sections ease in once ----------
const reveals = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'));
} else {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  reveals.forEach((el) => seen.observe(el));
}

// ---------- Product: one sentence, taken apart ----------
// The section pins while you scroll through it, and each quarter of the scroll is one step:
// 0 listening, 1 it hears its name, 2 it resolves "that one" and "Josh", 3 it acts.
const seq = document.getElementById('seq');
if (seq && !reduceMotion) {
  const pin = seq.querySelector('.seq__pin');
  const grid = seq.querySelector('.seq__grid');
  const talk = seq.querySelector('.seq__talk');
  const path = document.getElementById('seqPath');
  const orb = document.getElementById('seqOrb');
  const from = document.getElementById('refThat');
  const to = document.getElementById('refDeck');
  let step = -1;
  let queued = false;
  let lastD = '';

  // Pinned only when the whole picture fits on the screen; otherwise it rests, finished.
  function fit() {
    seq.classList.add('seq--live');
    if (grid.offsetHeight > pin.clientHeight) {
      seq.classList.remove('seq--live');
      seq.dataset.step = '3';
      step = -1;
      return false;
    }
    return true;
  }

  // A line from "that one's" up to "the deck", the thing it refers to.
  function route() {
    const box = talk.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x1 = a.left + a.width / 2 - box.left;
    const y1 = a.top - box.top - 2;
    const x2 = b.left + b.width / 2 - box.left;
    const y2 = b.bottom - box.top + 6;
    // Gentle S-curve: the control points stay inside the gap, so the line never hooks back.
    const lift = Math.max(0, y1 - y2) * 0.42;
    const bow = Math.min(16, Math.abs(x1 - x2) * 0.1);
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 - bow).toFixed(1)} ${(y1 - lift).toFixed(1)} ${(x2 - bow).toFixed(1)} ${(y2 + lift).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d !== lastD) {
      path.setAttribute('d', d);
      lastD = d;
    }
  }

  function update() {
    queued = false;
    if (!seq.classList.contains('seq--live')) return;
    const top = seq.getBoundingClientRect().top;
    const range = seq.offsetHeight - pin.offsetHeight;
    const p = Math.min(Math.max((nav.offsetHeight - top) / range, 0), 0.9999);
    const s = Math.min(3, Math.floor(p * 4));
    if (s !== step) {
      if (s === 1 && step < 1) {
        orb.classList.remove('is-heard');
        void orb.offsetWidth;
        orb.classList.add('is-heard');
      }
      step = s;
      seq.dataset.step = String(s);
    }
    if (s === 2) {
      route();
      const sub = p * 4 - 2;
      path.style.strokeDashoffset = String(Math.max(0, 1 - sub * 1.8));
    } else if (s < 2) {
      path.style.strokeDashoffset = '1';
    }
  }

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  if (fit()) update();
  window.addEventListener('scroll', queue, { passive: true });
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      lastD = '';
      if (fit()) update();
    }, 120);
  });
  if (document.fonts) document.fonts.ready.then(() => { lastD = ''; if (fit()) update(); });
}

// ---------- Privacy: one request, down the stack ----------
// Pins while you scroll; each seventh of the scroll is one step. Every part tagged data-at is
// .is-live on its own step and .is-done after it. Without the pin it rests with all of it done.
const stack = document.getElementById('stack');
if (stack && !reduceMotion) {
  const pin = stack.querySelector('.stack__pin');
  const grid = stack.querySelector('.stack__grid');
  const parts = [...stack.querySelectorAll('[data-at]')];
  const steps = 7;
  let step = -1;
  let queued = false;

  function paint(s) {
    stack.dataset.step = String(s);
    for (const part of parts) {
      const at = Number(part.dataset.at);
      part.classList.toggle('is-live', at === s);
      part.classList.toggle('is-done', at < s);
    }
  }

  function rest() {
    stack.dataset.step = 'rest';
    for (const part of parts) {
      part.classList.remove('is-live');
      part.classList.add('is-done');
    }
  }

  function fit() {
    stack.classList.add('stack--live');
    if (grid.offsetHeight > pin.clientHeight) {
      stack.classList.remove('stack--live');
      rest();
      step = -1;
      return false;
    }
    return true;
  }

  function update() {
    queued = false;
    if (!stack.classList.contains('stack--live')) return;
    const top = stack.getBoundingClientRect().top;
    const range = stack.offsetHeight - pin.offsetHeight;
    const p = Math.min(Math.max((nav.offsetHeight - top) / range, 0), 0.9999);
    const s = Math.min(steps - 1, Math.floor(p * steps));
    if (s !== step) {
      step = s;
      paint(s);
    }
  }

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  if (fit()) update();
  window.addEventListener('scroll', queue, { passive: true });
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      step = -1;
      if (fit()) update();
    }, 120);
  });
  if (document.fonts) document.fonts.ready.then(() => { step = -1; if (fit()) update(); });
}

// ---------- Product: seven asks, each played out on the phone beside it ----------
const asks = document.getElementById('asks');
const player = window.OnvoicePhone;
if (asks && player) {
  const items = [...asks.querySelectorAll('.asks__item')];
  const now = asks.querySelector('.asks__now');
  const said = document.getElementById('asksSaid');
  const phone = player.mount(document.getElementById('asksPhone'));
  const HOLD = 3200; // How long the finished screen stays up before the next ask.
  let cur = 0;
  let resting = false;
  let due = false;

  async function show(i, picked) {
    cur = (i + items.length) % items.length;
    due = false;
    items.forEach((b, j) => {
      b.setAttribute('aria-pressed', String(j === cur));
      b.classList.toggle('is-past', j < cur);
    });
    now.innerHTML = items[cur].querySelector('.asks__text').innerHTML;
    // Say the result only when someone picked it, not on every turn of the autoplay.
    if (picked) said.textContent = items[cur].querySelector('.asks__done').textContent;
    const scene = player.SCENES[items[cur].dataset.ask];
    if (!player.still) asks.style.setProperty('--dur', `${(await player.length(scene)) + HOLD}ms`);
    const finished = await phone.play(async (p) => { await scene(p); await p.wait(HOLD); });
    if (!finished || player.still) return;
    if (resting) due = true;
    else show(cur + 1);
  }
  const rest = (on) => {
    resting = on;
    if (!on && due) show(cur + 1);
  };

  items.forEach((b, i) => b.addEventListener('click', () => show(i, true)));
  if (player.still) {
    asks.classList.add('is-static');
  } else {
    phone.onwake = (on) => asks.classList.toggle('is-playing', on);
    phone.onwake(phone.awake);
    // Stay on this ask while someone is looking at it or moving through the list by keyboard.
    asks.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') rest(true); });
    asks.addEventListener('pointerleave', () => rest(false));
    asks.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) rest(true); });
    asks.addEventListener('focusout', (e) => { if (!asks.contains(e.relatedTarget)) rest(false); });
  }
  show(0);
}

// ---------- A day: the clock, the ruler and the tally follow the moment on screen ----------
const day = document.getElementById('day');
if (day) {
  const moments = [...day.querySelectorAll('.moment')];
  const dayClock = document.getElementById('dayClock');
  const ruler = document.getElementById('ruler');
  const tally = document.getElementById('tally');
  const slot = (name) => dayClock.querySelector(`[data-slot="${name}"]`);
  const keys = ['todos', 'events', 'written', 'checks'];
  const counts = Object.fromEntries(keys.map((k) => [k, tally.querySelector(`[data-k="${k}"]`)]));

  // What each moment adds to the tally, from data-add="todos:2 written".
  const adds = moments.map((m) => {
    const out = {};
    for (const token of (m.dataset.add || '').split(/\s+/).filter(Boolean)) {
      const [k, n] = token.split(':');
      out[k] = (out[k] || 0) + (n ? Number(n) : 1);
    }
    return out;
  });

  function setClock(time, ampm) {
    const [h, m] = time.split(':');
    const short = h.length === 1;
    slot('h1').style.setProperty('--n', short ? '0' : '1');
    slot('h2').style.setProperty('--n', h[h.length - 1]);
    slot('m1').style.setProperty('--n', m[0]);
    slot('m2').style.setProperty('--n', m[1]);
    dayClock.classList.toggle('is-short', short);
    dayClock.dataset.ampm = ampm;
  }

  function setTally(upto) {
    for (const k of keys) {
      let n = 0;
      for (let j = 0; j <= upto; j++) n += adds[j][k] || 0;
      const dd = counts[k];
      if (dd.textContent === String(n)) continue;
      dd.textContent = String(n);
      dd.classList.remove('is-bump');
      void dd.offsetWidth;
      dd.classList.add('is-bump');
    }
  }

  // The leading "1" of 10, 11 and 12 slides in; for other hours the clock shifts left by its width.
  const measure = () => dayClock.style.setProperty('--dw', `${slot('h1').offsetWidth}px`);
  measure();
  if (document.fonts) document.fonts.ready.then(measure);
  window.addEventListener('resize', measure);

  let live = -1;
  function activate(i) {
    if (i === live || i < 0) return;
    if (live >= 0) moments[live].classList.remove('is-live');
    live = i;
    const m = moments[i];
    m.classList.add('is-live', 'is-seen');
    setClock(m.dataset.time, m.dataset.ampm);
    ruler.style.setProperty('--f', ((Number(m.dataset.at) - 480) / 960).toFixed(4));
    setTally(i);
  }

  setClock(moments[0].dataset.time, moments[0].dataset.ampm);

  if (!('IntersectionObserver' in window)) {
    moments.forEach((m) => m.classList.add('is-seen'));
    activate(0);
  } else {
    if (reduceMotion) moments.forEach((m) => m.classList.add('is-seen'));
    const momentSeen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-seen');
          momentSeen.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -22% 0px' },
    );
    // A thin band across the middle of the screen: whichever moment crosses it is "now".
    const momentLive = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) activate(moments.indexOf(entry.target));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    moments.forEach((m) => {
      momentSeen.observe(m);
      momentLive.observe(m);
    });
  }
}
