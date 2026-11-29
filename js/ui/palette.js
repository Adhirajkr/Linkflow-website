// "Make LinkFlow Yours": Dark Mode is fixed (Obsidian Dark Glass); Light Mode has 10 theme cards.
import { state } from '../state.js';

export const THEMES = [
  { name: 'Antigravity Frost', accent: '#2563EB', bg: '#F2F4F7', surface: '#FFFFFF', text: '#0F172A' },
  { name: 'Obsidian Glass', accent: '#0F172A', bg: '#E2E8F0', surface: '#F8FAFC', text: '#0F172A' },
  { name: 'Nordic Slate', accent: '#0EA5E9', bg: '#EEF2F7', surface: '#DFE6EF', text: '#0F172A' },
  { name: 'Warm Sand', accent: '#D4854A', bg: '#F6E9DF', surface: '#E8D9CC', text: '#3B2414' },
  { name: 'Cyberpunk Neon', accent: '#EC4899', bg: '#EDE9FE', surface: '#F5F3FF', text: '#2E1065' },
  { name: 'Emerald Matrix', accent: '#10B981', bg: '#ECFDF5', surface: '#CFF7E1', text: '#064E3B' },
  { name: 'Crimson Velocity', accent: '#DC2626', bg: '#FEF2F2', surface: '#FDDEDD', text: '#7F1D1D' },
  { name: 'Royal Amethyst', accent: '#7C3AED', bg: '#F5F3FF', surface: '#EDE9FE', text: '#3B0764' },
  { name: 'Oceanic Depth', accent: '#0284C7', bg: '#F0F9FF', surface: '#DFF1FD', text: '#0C4A6E' },
  { name: 'Sakura Blossom', accent: '#DB2777', bg: '#FDF2F8', surface: '#FBE4EF', text: '#831843' },
];
const KEY = 'linkflow.theme.v2';

export function initPalette() {
  const root = document.getElementById('personalize'); if (!root) return;
  const grid = root.querySelector('#theme-grid'), title = root.querySelector('#banner-title'), sub = root.querySelector('#banner-sub');
  const modeBtns = [...root.querySelectorAll('[data-theme-mode]')];
  let idx = 0, touched = false;
  try { const v = parseInt(localStorage.getItem(KEY), 10); if (v >= 0 && v < THEMES.length) { idx = v; touched = true; } } catch (e) { /* storage unavailable */ }

  const cards = THEMES.map((t, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tc'; b.setAttribute('role', 'radio');
    b.style.cssText = `--t-bg:${t.bg};--t-surf:${t.surface};--t-acc:${t.accent};--t-tx:${t.text}`;
    b.innerHTML = '<div class="tc-prev" aria-hidden="true"><i></i><i>Aa</i></div><span></span>'; b.lastChild.textContent = `${i + 1}. ${t.name}`;
    b.addEventListener('click', () => { touched = true; state.dark = false; apply(i, true); });
    grid.appendChild(b); return b;
  });

  function apply(i, save) {
    idx = i; const t = THEMES[i]; state.custom = { accent: t.accent, bg: t.bg, surface: t.surface, text: t.text, name: t.name };
    if (save) { try { localStorage.setItem(KEY, String(i)); } catch (e) { /* ignore */ } }
    paint();
  }
  function paint() {
    const dark = state.dark, t = THEMES[idx];
    cards.forEach((c, i) => c.setAttribute('aria-checked', String(!dark && i === idx)));
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.themeMode === 'dark') === dark)));
    title.textContent = dark ? 'Obsidian Dark Glass Active' : `${t.name} Active`;
    sub.textContent = dark ? 'Tap the sun or any theme card to switch to Light Mode.' : 'Light Mode. Pick any card to change the theme, or switch back to Dark Mode.';
    root.classList.toggle('is-dark', dark);
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => { touched = true; state.dark = b.dataset.themeMode === 'dark'; paint(); }));

  // Self-playing preview until the visitor interacts: cycles the themes while the section is on screen.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; let timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; };
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver((es) => {
      if (es[0].isIntersecting && !touched && !timer) timer = setInterval(() => { if (touched || state.dark) return stop(); apply((idx + 1) % THEMES.length, false); }, 2400);
      else if (!es[0].isIntersecting) stop();
    }, { threshold: 0.4 }).observe(root);
  }
  apply(idx, false);
}
