// Motion helpers shared by every module: tokens, reduced motion, press squash,
// anticipation, magnetic CTA, scroll reveal, smart header, progress bar, number roll.

export const EASE = {
  out: "cubic-bezier(.22,1,.36,1)",
  in: "cubic-bezier(.55,0,1,.45)",
  inout: "cubic-bezier(.65,0,.35,1)",
  spring: "cubic-bezier(.34,1.56,.64,1)",
};
const mq = matchMedia("(prefers-reduced-motion: reduce)");
export const reduced = () => mq.matches;
export const anim = (el, kf, opts) => {
  if (!el || reduced()) return null;
  el.getAnimations().forEach((a) => a.cancel());
  return el.animate(kf, opts);
};

// 1) Squash & stretch on primary buttons.
export function initPress() {
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn--primary");
    if (!b || b.disabled) return;
    anim(b, [{ transform: "scale(1)" }, { transform: "scale(1.04,.9)" }], {
      duration: 90,
      easing: EASE.out,
      fill: "forwards",
    });
    const up = () => {
      anim(
        b,
        [
          { transform: "scale(1.04,.9)" },
          { transform: "scale(.97,1.05)", offset: 0.45 },
          { transform: "scale(1)" },
        ],
        { duration: 420, easing: EASE.spring },
      );
      b.removeEventListener("pointerup", up);
      b.removeEventListener("pointerleave", up);
    };
    b.addEventListener("pointerup", up);
    b.addEventListener("pointerleave", up);
  });
}

// 2) Anticipation: the icon winds back, then the action runs.
export function windUp(icon, dir = 1) {
  if (!icon || reduced()) return Promise.resolve();
  return icon
    .animate(
      [
        { transform: "none" },
        { transform: `translateX(${-4 * dir}px)`, offset: 0.4 },
        { transform: `translateX(${6 * dir}px)`, opacity: 0.4 },
      ],
      { duration: 260, easing: EASE.in },
    )
    .finished.catch(() => {});
}

// Magnetic hero CTA (fine pointers only).
export function initMagnetic() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (reduced()) return;
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 12;
      el.style.translate = `${x}px ${y}px`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.translate = "";
    });
  });
}

// Scroll reveal, once, with a small stagger inside groups.
export function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduced()) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("reveal")) : [];
        const i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = `${Math.min(i, 5) * 70}ms`;
        el.classList.add("is-in");
        el.addEventListener("transitionend", () => (el.style.transitionDelay = ""), { once: true });
        io.unobserve(el);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  els.forEach((el) => io.observe(el));
}

// Smart sticky header, progress bar, hero parallax, process line: one rAF scroll handler.
export function initScroll() {
  const header = document.getElementById("header");
  const bar = document.getElementById("progress");
  const media = document.querySelector(".hero__media");
  const steps = document.querySelector(".steps");
  const mbar = document.getElementById("mbar");
  let lastY = 0;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (header) {
      header.classList.toggle("is-solid", y > 40);
      const menuOpen = document.body.classList.contains("menu-open");
      header.classList.toggle("is-hidden", !menuOpen && y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove("is-hidden");
    }
    if (media && !reduced() && y < innerHeight) media.style.transform = `translateY(${y * 0.12}px)`;
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
      steps.style.setProperty("--sp", p.toFixed(3));
    }
    if (mbar) {
      const quote = document.getElementById("quote");
      const qr = quote ? quote.getBoundingClientRect() : null;
      const inQuote = qr && qr.top < innerHeight && qr.bottom > 0;
      mbar.classList.toggle("is-in", y > innerHeight * 0.6 && !inQuote);
    }
    lastY = y;
  };
  addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  requestAnimationFrame(update);
}

// Number roll: counts from the shown value to the new one.
const fmtUSD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const money = (n) => fmtUSD.format(Math.round(n / 10) * 10);
export function roll(el, to, fmt = (n) => String(Math.round(n))) {
  if (!el) return;
  const from = Number(el.dataset.v || 0);
  el.dataset.v = to;
  if (reduced() || from === to) {
    el.textContent = fmt(to);
    return;
  }
  cancelAnimationFrame(Number(el.dataset.raf || 0));
  const t0 = performance.now();
  const d = 420;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / d);
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) el.dataset.raf = requestAnimationFrame(step);
  };
  el.dataset.raf = requestAnimationFrame(step);
}
export function pop(el) {
  anim(el, [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], {
    duration: 240,
    easing: EASE.out,
  });
}
