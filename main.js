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

// ---------- Waveform: a fixed shape, so it looks the same on every load ----------
const wave = document.getElementById('wave');
if (wave) {
  const bars = 44;
  for (let i = 0; i < bars; i++) {
    const t = i / (bars - 1);
    // Three bursts of speech with quiet between them, like people taking turns.
    const turns = Math.abs(Math.sin(Math.PI * 3 * t)) ** 0.8;
    const grain = 0.6 + 0.4 * Math.abs(Math.sin(i * 2.3) + Math.cos(i * 0.9)) / 2;
    const bar = document.createElement('span');
    bar.style.setProperty('--h', String(Math.round(10 + 90 * turns * grain)));
    bar.style.setProperty('--i', String(i));
    wave.appendChild(bar);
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

// ---------- The hero: a recording, played live ----------
const SCRIPT = [
  { who: 'Josh', text: 'Priya wants the deck before Thursday’s call.' },
  { who: 'You', text: 'Okay. Hey Onvoice, add the deck to my list. That one’s for Josh.', wake: 2 },
  { result: { label: 'On Josh’s list', title: 'Send Priya the deck', tick: true } },
  { who: 'Josh', text: 'Good. Can she start before the launch?' },
  { who: 'You', text: 'Hey Onvoice, when can Priya start?', wake: 2 },
  { result: { label: 'From Tuesday’s call', body: 'Priya can start on the 3rd, after her notice period.' } },
];

const transcript = document.getElementById('transcript');
const dockOrb = document.getElementById('dockOrb');
const clock = document.getElementById('clock');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

async function speak(step) {
  const line = el('div', 'line enter');
  line.appendChild(el('span', step.who === 'You' ? 'badge badge--you' : 'badge', step.who));
  const p = line.appendChild(el('p'));
  transcript.appendChild(line);

  const words = step.text.split(' ');
  // The wake phrase is the first "Hey Onvoice," in the line; `wake` is its length in words.
  const wakeAt = step.wake ? words.findIndex((w) => w === 'Hey') : -1;
  let bed = null;
  const spoken = [];

  for (let i = 0; i < words.length; i++) {
    const inWake = wakeAt >= 0 && i >= wakeAt && i < wakeAt + step.wake;
    if (inWake && !bed) bed = p.appendChild(el('span', 'wake'));
    const parent = inWake ? bed : p;
    if (i > 0) parent.appendChild(document.createTextNode(' '));
    const word = parent.appendChild(el('span', 'w is-tail', words[i]));
    spoken.push(word);
    if (spoken.length > 2) spoken[spoken.length - 3].classList.remove('is-tail');

    if (inWake && i === wakeAt + step.wake - 1) {
      // Heard: the orb answers, the way the chime does in the app.
      dockOrb.classList.remove('is-heard');
      void dockOrb.offsetWidth;
      dockOrb.classList.add('is-heard');
      await wait(420);
    }
    await wait(/[.,?]$/.test(words[i]) ? 330 : 150);
  }
  await wait(350);
  spoken.forEach((w) => w.classList.remove('is-tail'));
}

function show(result) {
  const card = el('div', 'result enter');
  const label = card.appendChild(el('span', 'result__label'));
  if (result.tick) label.appendChild(el('span', 'tick'));
  label.appendChild(document.createTextNode(result.label));
  if (result.title) card.appendChild(el('span', 'result__title', result.title));
  if (result.body) card.appendChild(el('span', 'result__body', result.body));
  transcript.appendChild(card);
}

async function play() {
  for (;;) {
    transcript.style.transition = 'opacity 0.4s';
    transcript.style.opacity = '0';
    await wait(420);
    transcript.replaceChildren();
    transcript.style.opacity = '1';
    await wait(500);

    for (const step of SCRIPT) {
      if (step.result) {
        await wait(650);
        show(step.result);
        await wait(1700);
      } else {
        await speak(step);
        await wait(450);
      }
    }
    await wait(5200);
  }
}

if (transcript && !reduceMotion) {
  // Keep the still frame until the stage is on screen, then start.
  const start = new IntersectionObserver((entries, observer) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    setTimeout(play, 1600);
  });
  start.observe(transcript);

  let seconds = 12 * 60 + 42;
  setInterval(() => {
    seconds += 1;
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    clock.textContent = `${m}:${s}`;
  }, 1000);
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
    const lift = Math.max(24, (y1 - y2) * 0.55);
    const bow = Math.min(40, Math.abs(x1 - x2) * 0.2 + 16);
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

// ---------- Product: each request writes itself in, then its result ----------
function splitWords(node, start = 0) {
  let i = start;
  for (const child of [...node.childNodes]) {
    if (child.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const part of child.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const word = el('span', 'sw', part);
          word.style.setProperty('--i', String(i++));
          frag.appendChild(word);
        }
      }
      child.replaceWith(frag);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      i = splitWords(child, i);
    }
  }
  return i;
}

const saidRows = document.querySelectorAll('.said__row');
if (saidRows.length) {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    saidRows.forEach((row) => row.classList.add('is-on'));
  } else {
    saidRows.forEach((row) => {
      const words = splitWords(row.querySelector('.said__ask'));
      row.style.setProperty('--n', String(words));
    });
    const rowSeen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-on');
          rowSeen.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -18% 0px', threshold: 0.5 },
    );
    saidRows.forEach((row) => rowSeen.observe(row));
  }
}

// ---------- Product: a follow-up, played once ----------
const convo = document.getElementById('convo');
if (convo) {
  const parts = [...convo.children];
  const windowLine = parts.find((p) => p.classList.contains('convo__wait'));
  const at = [0, 1100, 2100, 3400, 4500];
  if (reduceMotion || !('IntersectionObserver' in window)) {
    parts.forEach((p) => p.classList.add('is-on'));
  } else {
    const convoSeen = new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        parts.forEach((p, i) => setTimeout(() => p.classList.add('is-on'), at[i] ?? i * 1000));
        if (windowLine) setTimeout(() => windowLine.classList.add('is-done'), at[3] + 200);
      },
      { threshold: 0.45 },
    );
    convoSeen.observe(convo);
  }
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

  // The pieces of each moment, in reading order, so they can assemble one after another.
  const PIECES = [
    '.moment__when', '.la', '.heard__line', '.todo', '.todo .chip',
    '.note', '.note header', '.note__sum', '.note__label', '.note li',
    '.event', '.notif', '.notif__acts', '.draft', '.doc', '.doc > *',
    '.ask__q', '.ask__a', '.ask__from', '.moment__note',
  ].join(', ');
  moments.forEach((m) => {
    m.querySelectorAll(PIECES).forEach((piece, k) => {
      piece.classList.add('pc');
      piece.style.setProperty('--k', String(k));
    });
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
