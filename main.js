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
    const hidden = phone.getBoundingClientRect().bottom + y + 24 - window.innerHeight;
    title.style.setProperty('--gone', clamp(y / (title.offsetHeight * 0.45)).toFixed(3));
    const left = hidden > 0 ? clamp(1 - y / hidden) : 0;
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
