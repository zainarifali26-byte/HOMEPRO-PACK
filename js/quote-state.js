// The quote list: items added from services and option cards. Fly-to-quote arc,
// counter pill, toasts and the live region all live here.

import { EASE, reduced, anim, pop } from "./motion.js";

const items = new Map();
const listeners = new Set();
const live = () => document.getElementById("live");

export const getItems = () => [...items.values()];
export const onChange = (fn) => listeners.add(fn);
const emit = () => listeners.forEach((fn) => fn(getItems()));

export function addItem(id, label) {
  if (items.has(id)) return false;
  items.set(id, { id, label });
  emit();
  return true;
}
export function removeItem(id) {
  if (!items.delete(id)) return;
  emit();
  document.querySelectorAll(`[data-add="${id}"]`).forEach((b) => setAdded(b, false));
}
export function setAdded(btn, on) {
  btn.setAttribute("aria-pressed", String(on));
  const t = btn.querySelector(".add-btn__t");
  if (t) t.textContent = on ? "Added" : btn.dataset.label || "Add to quote";
}

export function announce(msg) {
  const l = live();
  if (!l) return;
  l.textContent = "";
  requestAnimationFrame(() => (l.textContent = msg));
}

// 7) Arc: a small dot travels on a curve into the quote pill.
function flyTo(src, target) {
  if (reduced() || !src || !target) return Promise.resolve();
  const a = src.getBoundingClientRect();
  const c = target.getBoundingClientRect();
  if (!c.width) return Promise.resolve();
  const f = document.createElement("div");
  f.className = "flyer";
  f.setAttribute("aria-hidden", "true");
  f.innerHTML = '<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  document.body.append(f);
  const p0 = { x: a.left + a.width / 2 - 22, y: a.top + a.height / 2 - 22 };
  const p2 = { x: c.left + c.width / 2 - 22, y: c.top + c.height / 2 - 22 };
  const p1 = { x: (p0.x + p2.x) / 2, y: Math.min(p0.y, p2.y) - 90 };
  const kf = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    kf.push({ transform: `translate(${x}px,${y}px) scale(${1 - 0.6 * t})`, opacity: t > 0.92 ? 0 : 1 });
  }
  return f
    .animate(kf, { duration: 700, easing: EASE.inout })
    .finished.catch(() => {})
    .then(() => f.remove());
}

function visiblePill() {
  return [...document.querySelectorAll("[data-qpill]")].find((p) => p.getClientRects().length && !p.hidden) || null;
}

export function initQuoteState() {
  const pills = document.querySelectorAll("[data-qpill]");
  onChange((list) => {
    pills.forEach((p) => {
      p.hidden = list.length === 0;
      const n = p.querySelector(".qpill__n");
      if (n) {
        n.textContent = list.length;
        pop(n);
      }
    });
  });
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.dataset.add;
    if (btn.getAttribute("aria-pressed") === "true") {
      removeItem(id);
      announce(`Removed ${btn.dataset.name} from your quote.`);
      return;
    }
    const added = addItem(id, btn.dataset.name);
    setAdded(btn, true);
    if (!added) return;
    // Show the pill first so the flyer has somewhere to land.
    const pill = visiblePill() || document.querySelector(".header [data-qpill]");
    await flyTo(btn, pill);
    if (pill) {
      anim(pill, [{ transform: "scale(1)" }, { transform: "scale(1.12,.92)" }, { transform: "scale(1)" }], {
        duration: 320,
        easing: EASE.spring,
      });
    }
    navigator.vibrate?.(10);
    const n = getItems().length;
    announce(`Added ${btn.dataset.name} to your quote. ${n} item${n === 1 ? "" : "s"}.`);
    toast(`${btn.dataset.name} added to your quote`, "Review", "#quote");
  });
}

// Toasts: role status, auto dismiss after 4.5s, paused on hover or focus.
export function toast(msg, actionLabel, href) {
  const wrap = document.getElementById("toasts");
  if (!wrap) return;
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const span = document.createElement("span");
  span.textContent = msg;
  t.append(span);
  if (actionLabel && href) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = actionLabel;
    a.className = "link-btn";
    a.style.color = "inherit";
    a.style.marginLeft = "auto";
    a.addEventListener("click", () => close());
    t.append(a);
  }
  const x = document.createElement("button");
  x.type = "button";
  x.setAttribute("aria-label", "Dismiss");
  x.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  if (actionLabel) x.style.marginLeft = "4px";
  t.append(x);
  wrap.append(t);
  while (wrap.children.length > 2) wrap.firstElementChild.remove();
  anim(t, [{ transform: "translateY(16px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], {
    duration: 300,
    easing: EASE.spring,
  });
  let timer;
  let left = 4500;
  let start;
  const run = () => {
    start = Date.now();
    timer = setTimeout(close, left);
  };
  const pause = () => {
    clearTimeout(timer);
    left -= Date.now() - start;
  };
  function close() {
    clearTimeout(timer);
    const a = anim(t, [{ opacity: 1 }, { opacity: 0, transform: "translateY(8px)" }], { duration: 160, easing: EASE.in });
    if (a) a.finished.then(() => t.remove()).catch(() => t.remove());
    else t.remove();
  }
  x.addEventListener("click", close);
  t.addEventListener("pointerenter", pause);
  t.addEventListener("pointerleave", run);
  t.addEventListener("focusin", pause);
  t.addEventListener("focusout", run);
  run();
}
