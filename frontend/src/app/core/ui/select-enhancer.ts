// Har <select> ko theme wale animated dropdown se badalta hai.
// Asli <select> DOM me rehta hai (hidden), isliye Angular bindings, (change) aur forms waise hi chalte hain.
// Kisi select par native rakhna ho to us par data-native attribute laga dein.

type Enh = { btn: HTMLButtonElement; label: HTMLSpanElement; chev: HTMLSpanElement; mo: MutationObserver; cls: string; min: string };
type Open = { sel: HTMLSelectElement; pop: HTMLDivElement; items: HTMLDivElement[]; active: number };

const REG = new Map<HTMLSelectElement, Enh>();
const pending = new Set<HTMLSelectElement>();
let started = false;
let cur: Open | null = null;
let swallowUntil = 0;

const BASE = 'inline-flex items-center justify-between gap-2 text-left cursor-pointer transition-colors duration-150 hover:border-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';
const POP = 'fixed z-[1000] overflow-y-auto overflow-x-hidden rounded-sm border border-light-outline-variant bg-light-surface-container-lowest py-1 shadow-[0_12px_32px_rgba(59,47,42,0.16)] transition duration-150 ease-out';
const ITEM = 'flex items-center justify-between gap-3 px-gutter-md py-2 font-body text-body-md text-light-on-surface transition-colors duration-100';

function btnClass(sel: HTMLSelectElement): string {
  return BASE + ' ' + sel.className.split(/\s+/).filter(c => c && c !== 'sr-only').join(' ');
}

function refresh(sel: HTMLSelectElement) {
  const e = REG.get(sel);
  if (!e) return;
  const o = sel.options[sel.selectedIndex];
  const text = o ? (o.text || '').trim() : '';
  if (e.label.textContent !== text) e.label.textContent = text;
  const c = btnClass(sel);
  if (c !== e.cls) { e.cls = c; e.btn.className = c; }
  e.btn.disabled = sel.disabled;
  e.btn.classList.toggle('opacity-60', sel.disabled);
  e.btn.classList.toggle('cursor-not-allowed', sel.disabled);
}

function queue(sel: HTMLSelectElement) {
  if (!REG.has(sel) || pending.has(sel)) return;
  pending.add(sel);
  queueMicrotask(() => { pending.delete(sel); refresh(sel); });
}

function enhance(sel: HTMLSelectElement) {
  if (REG.has(sel) || sel.multiple || sel.size > 1 || sel.hasAttribute('data-native')) return;
  const w = sel.getBoundingClientRect().width;
  const min = w > 0 && !sel.classList.contains('w-full') ? Math.ceil(w) + 'px' : '';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  const al = sel.getAttribute('aria-label');
  if (al) btn.setAttribute('aria-label', al);
  if (min) btn.style.minWidth = min;

  const label = document.createElement('span');
  label.className = 'truncate flex-1';
  const chev = document.createElement('span');
  chev.className = 'material-symbols-outlined text-[20px] leading-none shrink-0 transition-transform duration-200';
  chev.textContent = 'expand_more';
  chev.setAttribute('aria-hidden', 'true');
  btn.append(label, chev);

  const mo = new MutationObserver(() => refresh(sel));
  mo.observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'class', 'label'] });

  REG.set(sel, { btn, label, chev, mo, cls: '', min });
  sel.after(btn);
  sel.classList.add('sr-only');
  sel.tabIndex = -1;
  sel.setAttribute('aria-hidden', 'true');

  btn.addEventListener('click', () => {
    if (Date.now() < swallowUntil) return;
    if (cur && cur.sel === sel) closeList(); else openList(sel);
  });
  btn.addEventListener('keydown', ev => {
    if (!cur && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { ev.preventDefault(); openList(sel); }
  });
  sel.addEventListener('change', () => refresh(sel));
  refresh(sel);
}

function place(btn: HTMLElement, pop: HTMLElement) {
  const r = btn.getBoundingClientRect();
  pop.style.minWidth = Math.max(r.width, 160) + 'px';
  pop.style.maxHeight = '288px';
  const h = Math.min(pop.scrollHeight, 288);
  const below = window.innerHeight - r.bottom - 12;
  const above = r.top - 12;
  const up = below < h && above > below;
  pop.style.maxHeight = Math.max(120, Math.min(288, up ? above : below)) + 'px';
  const ph = pop.offsetHeight, pw = pop.offsetWidth;
  pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8)) + 'px';
  pop.style.top = (up ? r.top - ph - 4 : r.bottom + 4) + 'px';
  pop.classList.add(up ? 'origin-bottom' : 'origin-top');
}

function paint() {
  if (!cur) return;
  const { sel, items, active } = cur;
  items.forEach((d, i) => {
    const selected = i === sel.selectedIndex;
    d.classList.toggle('bg-light-secondary-container', selected);
    d.classList.toggle('font-medium', selected);
    d.classList.toggle('bg-light-surface-container-low', i === active && !selected);
    d.setAttribute('aria-selected', String(selected));
    const ck = d.lastElementChild as HTMLElement | null;
    if (ck) ck.style.visibility = selected ? 'visible' : 'hidden';
  });
}

function setActive(i: number) {
  if (!cur) return;
  cur.active = i;
  paint();
  cur.items[i]?.scrollIntoView({ block: 'nearest' });
}

function openList(sel: HTMLSelectElement) {
  const e = REG.get(sel);
  if (!e || sel.disabled) return;
  closeList(true);

  const pop = document.createElement('div');
  pop.setAttribute('role', 'listbox');
  pop.className = POP + ' opacity-0 scale-95 -translate-y-1';
  const cap = sel.classList.contains('capitalize');
  const items: HTMLDivElement[] = [];

  Array.from(sel.options).forEach((o, i) => {
    const d = document.createElement('div');
    d.setAttribute('role', 'option');
    d.className = ITEM + (cap ? ' capitalize' : '') + (o.disabled ? ' opacity-40 cursor-not-allowed' : ' cursor-pointer');
    const t = document.createElement('span');
    t.className = 'truncate';
    t.textContent = (o.text || '').trim();
    const ck = document.createElement('span');
    ck.className = 'material-symbols-outlined text-[18px] leading-none shrink-0 text-light-primary';
    ck.textContent = 'check';
    ck.style.visibility = 'hidden';
    d.append(t, ck);
    d.addEventListener('mousedown', ev => ev.preventDefault());
    d.addEventListener('mousemove', () => { if (cur && !o.disabled && cur.active !== i) setActive(i); });
    d.addEventListener('click', () => { if (!o.disabled) choose(sel, i); });
    pop.appendChild(d);
    items.push(d);
  });

  document.body.appendChild(pop);
  cur = { sel, pop, items, active: Math.max(0, sel.selectedIndex) };
  place(e.btn, pop);
  paint();
  e.btn.setAttribute('aria-expanded', 'true');
  e.chev.classList.add('rotate-180');
  requestAnimationFrame(() => {
    pop.classList.remove('opacity-0', 'scale-95', '-translate-y-1');
    pop.classList.add('opacity-100', 'scale-100', 'translate-y-0');
  });
  items[cur.active]?.scrollIntoView({ block: 'nearest' });
}

function closeList(immediate = false) {
  if (!cur) return;
  const { sel, pop } = cur;
  cur = null;
  const e = REG.get(sel);
  if (e) { e.btn.setAttribute('aria-expanded', 'false'); e.chev.classList.remove('rotate-180'); }
  if (immediate) { pop.remove(); return; }
  pop.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
  pop.classList.add('opacity-0', 'scale-95', '-translate-y-1');
  setTimeout(() => pop.remove(), 160);
}

function choose(sel: HTMLSelectElement, i: number) {
  const changed = sel.selectedIndex !== i;
  sel.selectedIndex = i;
  if (changed) {
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  closeList();
  REG.get(sel)?.btn.focus();
}

function step(dir: 1 | -1) {
  if (!cur) return;
  const n = cur.items.length;
  let i = cur.active;
  for (let k = 0; k < n; k++) {
    i = (i + dir + n) % n;
    if (!cur.sel.options[i].disabled) { setActive(i); return; }
  }
}

function wrapSetter(proto: object, prop: string, after: (self: any) => void) {
  const d = Object.getOwnPropertyDescriptor(proto, prop);
  if (!d || !d.set || !d.get) return;
  Object.defineProperty(proto, prop, {
    configurable: true, enumerable: d.enumerable, get: d.get,
    set(v: unknown) { d.set!.call(this, v); after(this); },
  });
}

function sweep() {
  for (const [sel, e] of REG) {
    if (!sel.isConnected) {
      e.mo.disconnect(); e.btn.remove(); REG.delete(sel);
      if (cur && cur.sel === sel) closeList(true);
      continue;
    }
    if (e.btn.previousElementSibling !== sel) sel.after(e.btn);
  }
}

function init() {
  wrapSetter(HTMLSelectElement.prototype, 'value', s => queue(s));
  wrapSetter(HTMLSelectElement.prototype, 'selectedIndex', s => queue(s));
  wrapSetter(HTMLOptionElement.prototype, 'selected', o => {
    const p = o.parentElement;
    const s = p instanceof HTMLSelectElement ? p : p?.parentElement;
    if (s instanceof HTMLSelectElement) queue(s);
  });

  document.querySelectorAll('select').forEach(s => enhance(s));

  new MutationObserver(records => {
    for (const r of records) {
      r.addedNodes.forEach(n => {
        if (n instanceof HTMLSelectElement) enhance(n);
        else if (n instanceof HTMLElement) n.querySelectorAll('select').forEach(s => enhance(s));
      });
    }
    sweep();
  }).observe(document.body, { childList: true, subtree: true });

  document.addEventListener('pointerdown', ev => {
    if (!cur) return;
    const t = ev.target as Node;
    const btn = REG.get(cur.sel)?.btn;
    if (!cur.pop.contains(t) && !(btn && btn.contains(t))) closeList();
  }, true);

  document.addEventListener('keydown', ev => {
    if (!cur) return;
    switch (ev.key) {
      case 'ArrowDown': ev.preventDefault(); step(1); break;
      case 'ArrowUp': ev.preventDefault(); step(-1); break;
      case 'Home': ev.preventDefault(); setActive(0); break;
      case 'End': ev.preventDefault(); setActive(cur.items.length - 1); break;
      case 'Enter':
      case ' ': {
        ev.preventDefault(); ev.stopPropagation();
        swallowUntil = Date.now() + 300;
        const o = cur.sel.options[cur.active];
        if (o && !o.disabled) choose(cur.sel, cur.active); else closeList();
        break;
      }
      case 'Escape': {
        ev.preventDefault(); ev.stopPropagation();
        const b = REG.get(cur.sel)?.btn;
        closeList(); b?.focus();
        break;
      }
      case 'Tab': closeList(); break;
    }
  }, true);

  window.addEventListener('scroll', ev => { if (cur && !cur.pop.contains(ev.target as Node)) closeList(); }, true);
  window.addEventListener('resize', () => closeList(true));
  document.addEventListener('reset', ev => {
    const f = ev.target as HTMLFormElement;
    setTimeout(() => f.querySelectorAll('select').forEach(s => queue(s)), 0);
  }, true);
}

/** Hydration poori hone ke baad chalta hai (warna server wala HTML mismatch hota). */
export function startSelectEnhancer(app?: { whenStable(): Promise<unknown> }) {
  if (typeof document === 'undefined' || started) return;
  const run = () => { if (started) return; started = true; init(); };
  if (!app) { run(); return; }
  app.whenStable().then(() => setTimeout(run, 150));
  setTimeout(run, 4000);
}