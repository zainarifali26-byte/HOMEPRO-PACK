// Price estimator. The form markup comes from each niche's content file;
// the maths for each niche lives here. All numbers are rough concept ranges.

import { roll, money, reduced } from "./motion.js";

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const CALC = {
  roof(v) {
    const rate = { shingle: 4.75, impact: 6.25, metal: 11.5, tile: 9.5 }[v.material];
    const pitch = { low: 1, medium: 1.12, steep: 1.28 }[v.pitch];
    const stories = { 1: 1, 2: 1.08, 3: 1.15 }[v.stories];
    const layers = { 1: 1, 2: 1.06 }[v.layers];
    const mid = v.area * rate * pitch * stories * layers;
    const life = { shingle: "20–30 yrs", impact: "25–30 yrs", metal: "40–70 yrs", tile: "50+ yrs" }[v.material];
    const days = Math.ceil((v.area * pitch) / 1600) + (v.material === "metal" || v.material === "tile" ? 1 : 0);
    return {
      mid,
      spread: 0.12,
      metrics: {
        a: Math.round(v.area / 100),
        b: `${days}–${days + 1} days`,
        c: life,
        d: v.layers === "2" ? "2 layers" : "1 layer",
      },
      bars: { Materials: 0.45, Labor: 0.35, "Tear-off": 0.12, "Permit & cleanup": 0.08 },
    };
  },
  hvac(v) {
    const tons = clamp(Math.round((v.area / 550) * 2) / 2, 1.5, 5);
    const sys = { ac: [2600, 2200], hp: [3000, 2600], combo: [3400, 3200] }[v.system];
    const eff = { 14: [1, 14.3], 16: [1.12, 16], 18: [1.25, 18] }[v.seer];
    const ducts = { keep: 0, repair: 1500, new: 5500 }[v.ducts];
    const mid = (sys[1] + sys[0] * tons) * eff[0] + ducts;
    const kwh = (s) => (tons * 12000 * 2800) / (s * 1000);
    const cost = kwh(eff[1]) * 0.14;
    const old = kwh(10) * 0.14;
    return {
      mid,
      spread: 0.1,
      metrics: {
        a: `${tons} tons`,
        b: money(cost),
        c: money(Math.max(0, old - cost)),
        d: ducts ? money(ducts) : "None",
      },
      bars: { Equipment: 0.55, Labor: 0.3, "Parts & permit": 0.15 },
    };
  },
  plumb(v) {
    const baths = Number(v.baths);
    const jobs = {
      tank: [1900 + Math.max(0, baths - 2) * 150, "3–5 hours"],
      tankless: [4300 + Math.max(0, baths - 2) * 300, "1 day"],
      leak: [380, "1–3 hours"],
      drain: [290, "1–2 hours"],
      sewer: [350, "1–2 hours"],
      repipe: [4200 + baths * 2400, `${1 + Math.ceil(baths / 2)}–${2 + Math.ceil(baths / 2)} days`],
    }[v.job];
    const timing = { scheduled: 1, sameday: 1.15, night: 1.35 }[v.timing];
    const access = { easy: 1, wall: 1.25 }[v.access];
    const mid = jobs[0] * timing * access;
    return {
      mid,
      spread: 0.18,
      metrics: {
        a: jobs[1],
        b: v.timing === "night" ? "Included" : v.timing === "sameday" ? "Small rush fee" : "None",
        c: v.access === "wall" ? "Wall or ceiling" : "Open access",
        d: `${baths} bath${baths === 1 ? "" : "s"}`,
      },
      bars: { Parts: 0.4, Labor: 0.48, "Trip & fees": 0.12 },
    };
  },
};

export function initEstimator() {
  const form = document.getElementById("estForm");
  if (!form) return;
  const niche = document.body.dataset.niche;
  const calc = CALC[niche];
  const lowEl = document.getElementById("estLow");
  const highEl = document.getElementById("estHigh");
  const bars = document.getElementById("estBars");
  let first = true;

  const read = () => {
    const v = {};
    new FormData(form).forEach((val, key) => (v[key] = val));
    form.querySelectorAll('input[type="range"]').forEach((r) => (v[r.name] = Number(r.value)));
    return v;
  };

  const paintRange = (r) => {
    const p = ((r.value - r.min) / (r.max - r.min)) * 100;
    r.style.setProperty("--fill", `${p}%`);
    const out = form.querySelector(`output[for="${r.id}"]`);
    if (out) out.textContent = Number(r.value).toLocaleString("en-US") + (r.dataset.unit ? ` ${r.dataset.unit}` : "");
  };

  const update = () => {
    const v = read();
    const res = calc(v);
    const low = res.mid * (1 - res.spread);
    const high = res.mid * (1 + res.spread);
    roll(lowEl, low, money);
    roll(highEl, high, money);
    Object.entries(res.metrics).forEach(([k, val]) => {
      const el = document.querySelector(`[data-m="${k}"]`);
      if (el) el.textContent = val;
    });
    if (bars) {
      bars.innerHTML = "";
      const total = Object.values(res.bars).reduce((a, b) => a + b, 0);
      Object.entries(res.bars).forEach(([label, share]) => {
        const row = document.createElement("div");
        row.className = "bar";
        const l = document.createElement("span");
        l.textContent = label;
        const tr = document.createElement("span");
        tr.className = "bar__track";
        const fill = document.createElement("span");
        fill.className = "bar__fill";
        fill.style.display = "block";
        fill.style.setProperty("--w", first && !reduced() ? 0 : share / 0.6);
        tr.append(fill);
        const amt = document.createElement("span");
        amt.textContent = money((res.mid * share) / total);
        row.append(l, tr, amt);
        bars.append(row);
        if (first && !reduced()) requestAnimationFrame(() => requestAnimationFrame(() => fill.style.setProperty("--w", share / 0.6)));
      });
      first = false;
    }
    // Hand the estimate to the quote form.
    document.dispatchEvent(new CustomEvent("estimate", { detail: { low, high, v } }));
  };

  form.querySelectorAll('input[type="range"]').forEach((r) => {
    paintRange(r);
    r.addEventListener("input", () => paintRange(r));
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  update();
}
