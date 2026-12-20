// ---------- Dark mode toggle ----------
// The initial theme is set by the inline script in <head>; this only handles clicks.
const themeBtn = document.getElementById('theme-toggle');
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  // The label stays "Dark mode"; aria-pressed and the icon show whether it's on.
  themeBtn.setAttribute('aria-pressed', String(dark));
}
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('dashboard.theme', next); } catch {}
  syncThemeButton();
});
syncThemeButton();

// ---------- Date & greeting ----------
function renderDate() {
  const now = new Date();
  document.getElementById('weekday').textContent =
    now.toLocaleDateString(undefined, { weekday: 'long' });
  document.getElementById('full-date').textContent =
    now.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  const h = now.getHours();
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  document.getElementById('greeting').textContent = `Good ${part}`;
}
renderDate();
setInterval(renderDate, 60 * 1000); // keeps it right past midnight

// ---------- To-do list ----------
const STORAGE_KEY = 'dashboard.todos';
let todos = load();

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const empty = document.getElementById('todo-empty');
const count = document.getElementById('todo-count');

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function save() {
  // Storage can be blocked or full (e.g. private browsing): keep working in memory.
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); } catch {}
}

// Rebuilds the list. `focus` = { index, part: 'check' | 'delete' } puts keyboard
// focus back where it was, since rebuilding destroys the focused control.
function renderTodos(focus) {
  list.replaceChildren();
  todos.forEach((todo, i) => {
    const li = document.createElement('li');
    li.classList.toggle('done', todo.done);

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = todo.done;
    box.setAttribute('aria-label', `Mark "${todo.text}" as done`);
    box.addEventListener('change', () => {
      todo.done = box.checked;
      save(); renderTodos({ index: i, part: 'check' });
    });

    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = todo.text;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete';
    del.textContent = '×';
    del.setAttribute('aria-label', `Delete "${todo.text}"`);
    del.addEventListener('click', () => {
      todos = todos.filter(t => t !== todo);
      save();
      // Focus the task that moved into this spot, else the one above, else the input.
      renderTodos({ index: Math.min(i, todos.length - 1), part: 'delete' });
    });

    li.append(box, text, del);
    list.append(li);
  });

  if (focus) {
    const li = list.children[focus.index];
    if (li) li.querySelector(focus.part === 'check' ? 'input' : '.delete').focus();
    else input.focus();
  }

  const left = todos.filter(t => !t.done).length;
  count.textContent = `${left} left`;
  empty.hidden = todos.length > 0;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = '';
  save(); renderTodos();
});

document.getElementById('clear-done').addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  save(); renderTodos();
});

renderTodos();

// ---------- Quotes ----------
const QUOTES = [
  ['The secret of getting ahead is getting started.', 'Mark Twain'],
  ['It always seems impossible until it’s done.', 'Nelson Mandela'],
  ['Well done is better than well said.', 'Benjamin Franklin'],
  ['You miss 100% of the shots you don’t take.', 'Wayne Gretzky'],
  ['Act as if what you do makes a difference. It does.', 'William James'],
  ['Quality is not an act, it is a habit.', 'Aristotle'],
  ['Small deeds done are better than great deeds planned.', 'Peter Marshall'],
  ['The best way out is always through.', 'Robert Frost'],
  ['Believe you can and you’re halfway there.', 'Theodore Roosevelt'],
  ['Do what you can, with what you have, where you are.', 'Theodore Roosevelt'],
  ['Simplicity is the ultimate sophistication.', 'Leonardo da Vinci'],
  ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
  ['Energy and persistence conquer all things.', 'Benjamin Franklin'],
  ['What you do today can improve all your tomorrows.', 'Ralph Marston'],
  ['Start where you are. Use what you have. Do what you can.', 'Arthur Ashe'],
  ['The only way to do great work is to love what you do.', 'Steve Jobs'],
  ['Action is the foundational key to all success.', 'Pablo Picasso'],
  ['Little by little, one travels far.', 'J.R.R. Tolkien'],
  ['Dream big. Start small. Act now.', 'Robin Sharma'],
  ['Don’t watch the clock; do what it does. Keep going.', 'Sam Levenson'],
];
let lastQuote = -1;

function showQuote() {
  let i;
  do { i = Math.floor(Math.random() * QUOTES.length); } while (i === lastQuote);
  lastQuote = i;
  document.getElementById('quote-text').textContent = QUOTES[i][0];
  document.getElementById('quote-author').textContent = QUOTES[i][1];
}
document.getElementById('new-quote').addEventListener('click', showQuote);
showQuote();

// ---------- Gear clock ----------
const SVG_NS = 'http://www.w3.org/2000/svg';
const TOOTH = 2.2; // pitch radius per tooth: gears with the same value mesh

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  return node;
}

// Outline of a gear with `teeth` teeth around pitch radius `r`, with a hollow centre.
function gearPath(teeth, r) {
  const outer = r + 2.2, root = r - 2.6, p = (Math.PI * 2) / teeth;
  const pt = (a, rad) => `${(Math.cos(a) * rad).toFixed(2)} ${(Math.sin(a) * rad).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const c = i * p;
    d += (i ? 'L' : 'M') + pt(c - 0.5 * p, root)
      + 'L' + pt(c - 0.24 * p, root)
      + 'L' + pt(c - 0.13 * p, outer)
      + 'L' + pt(c + 0.13 * p, outer)
      + 'L' + pt(c + 0.24 * p, root);
  }
  d += 'Z';
  const hole = r * 0.62;
  d += `M${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z`;
  return d;
}

// Each gear meshes with its parent at `angle` (degrees, from the parent's centre).
const GEARS = [
  { teeth: 16, x: 85, y: 95, fill: 'url(#brass)', solid: '#b8872f' },
  { teeth: 10, parent: 0, angle: 0, fill: 'url(#steel)', solid: '#9aa4b0' },
  { teeth: 12, parent: 0, angle: 125, fill: 'url(#steel)', solid: '#9aa4b0' },
  { teeth: 8, parent: 1, angle: -100, fill: 'url(#brass)', solid: '#b8872f' },
  { teeth: 9, parent: 0, angle: 230, fill: 'url(#brass)', solid: '#b8872f' },
];

const gearLayer = document.getElementById('gears');
for (const g of GEARS) {
  g.r = g.teeth * TOOTH;
  g.pitch = 360 / g.teeth;
  if (g.parent === undefined) {
    g.dir = 1; g.ratio = 1; g.offset = 0;
  } else {
    const P = GEARS[g.parent];
    const a = g.angle * Math.PI / 180;
    g.x = P.x + Math.cos(a) * (P.r + g.r);
    g.y = P.y + Math.sin(a) * (P.r + g.r);
    g.dir = -P.dir;
    g.ratio = P.ratio * P.teeth / g.teeth;
    // Phase: where the parent has a tooth on the line of centres, this gear has a gap.
    const fP = (((g.angle - P.offset) / P.pitch) % 1 + 1) % 1;
    g.offset = g.angle + 180 - g.pitch * (0.5 - fP);
  }

  const group = el('g', {});
  group.append(
    el('path', { d: gearPath(g.teeth, g.r), fill: g.fill, 'fill-rule': 'evenodd',
                 stroke: 'rgba(0,0,0,.35)', 'stroke-width': 0.6 }),
  );
  // spokes and hub
  const hole = g.r * 0.62;
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2;
    group.append(el('line', { x1: 0, y1: 0, x2: Math.cos(a) * hole, y2: Math.sin(a) * hole,
                              stroke: g.solid, 'stroke-width': 3 }));
  }
  group.append(el('circle', { r: 3.2, fill: '#3a3f47', stroke: '#c9973f', 'stroke-width': 1 }));
  gearLayer.append(group);
  g.node = group;
}

// Hour marks on the bezel
const marks = document.getElementById('marks');
for (let i = 0; i < 12; i++) {
  const a = (i * 30 - 90) * Math.PI / 180;
  const inner = i % 3 === 0 ? 84 : 87;
  marks.append(el('line', {
    x1: 100 + Math.cos(a) * inner, y1: 100 + Math.sin(a) * inner,
    x2: 100 + Math.cos(a) * 94, y2: 100 + Math.sin(a) * 94,
    stroke: '#1d232b', 'stroke-width': i % 3 === 0 ? 3 : 1.5, 'stroke-linecap': 'round',
  }));
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hourHand = document.getElementById('hour-hand');
const minuteHand = document.getElementById('minute-hand');
const secondHand = document.getElementById('second-hand');
const clockSvg = document.getElementById('clock');

function tick() {
  const now = new Date();
  const s = now.getSeconds();
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  hourHand.setAttribute('transform', `rotate(${h * 30} 100 100)`);
  minuteHand.setAttribute('transform', `rotate(${m * 6} 100 100)`);
  secondHand.setAttribute('transform', `rotate(${s * 6} 100 100)`);
  const label = `Analog clock showing ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  if (clockSvg.getAttribute('aria-label') !== label) clockSvg.setAttribute('aria-label', label);

  // The main gear turns 6° per second, smoothly; the others follow their ratios.
  // Multiply by the ratio *before* wrapping to 360°: wrapping first makes the
  // faster gears jump once a minute.
  const seconds = reduceMotion.matches ? 0 : now.getTime() / 1000;
  for (const g of GEARS) {
    const rot = g.offset + g.dir * ((seconds * 6 * g.ratio) % 360);
    g.node.setAttribute('transform', `translate(${g.x.toFixed(2)} ${g.y.toFixed(2)}) rotate(${rot.toFixed(2)})`);
  }
  requestAnimationFrame(tick);
}
tick();
