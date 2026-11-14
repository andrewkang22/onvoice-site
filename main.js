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
