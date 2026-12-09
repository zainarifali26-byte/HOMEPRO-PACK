// "What's going on?" checker. Symptoms come from the niche content (JSON block);
// the result shows urgency, the likely service and what to do right now.

import { windUp, anim, EASE } from "./motion.js";
import { announce } from "./quote-state.js";

const LEVELS = [
  { t: "Can wait", c: "var(--ok)", s: "Book a routine visit when it suits you." },
  { t: "Book soon", c: "var(--ok)", s: "Plan a visit in the next few weeks." },
  { t: "Book this week", c: "var(--warn)", s: "Small problems like this grow quickly." },
  { t: "Urgent", c: "var(--bad)", s: "Call now. We treat this as an emergency." },
];

export function initChecker() {
  const form = document.getElementById("checkForm");
  const cfgEl = document.getElementById("checkCfg");
  if (!form || !cfgEl) return;
  const cfg = JSON.parse(cfgEl.textContent);
  const out = document.getElementById("verdict");
  const empty = document.getElementById("checkEmpty");
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener("change", () => {
    const n = form.querySelectorAll("input:checked").length;
    btn.setAttribute("aria-disabled", String(n === 0));
    if (!out.hidden && n === 0) out.hidden = true;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const picked = [...form.querySelectorAll("input:checked")].map((i) => cfg.symptoms.find((s) => s.id === i.value));
    if (!picked.length) {
      empty.hidden = false;
      anim(empty, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], {
        duration: 260,
        easing: EASE.out,
      });
      return;
    }
    empty.hidden = true;
    await windUp(btn.querySelector(".arrow"));
    const level = Math.max(...picked.map((s) => s.urg));
    const count = {};
    picked.forEach((s) => (count[s.svc] = (count[s.svc] || 0) + s.urg + 1));
    const svc = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
    const L = LEVELS[level];
    out.dataset.level = level;
    out.style.setProperty("--lvl", L.c);
    out.querySelector(".gauge").style.setProperty("--g", 0);
    out.querySelector(".gauge b").textContent = `${level + 1}/4`;
    out.querySelector(".verdict__lvl").textContent = L.t;
    out.querySelector(".verdict__svc").textContent = `Likely service: ${svc}. ${L.s}`;
    const ol = out.querySelector("ol");
    ol.innerHTML = "";
    picked
      .sort((a, b) => b.urg - a.urg)
      .slice(0, 3)
      .forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s.tip;
        ol.append(li);
      });
    const book = out.querySelector("[data-book]");
    book.dataset.service = svc;
    out.hidden = false;
    anim(out, [{ opacity: 0, transform: "translateY(10px) scale(.98)" }, { opacity: 1, transform: "none" }], {
      duration: 320,
      easing: EASE.out,
    });
    requestAnimationFrame(() => requestAnimationFrame(() => out.querySelector(".gauge").style.setProperty("--g", (level + 1) / 4)));
    announce(`Result: ${L.t}. Likely service: ${svc}.`);
    out.focus({ preventScroll: true });
    if (out.getBoundingClientRect().bottom > innerHeight) out.scrollIntoView({ block: "nearest" });
  });

  out.querySelector("[data-book]").addEventListener("click", (e) => {
    document.dispatchEvent(new CustomEvent("prefill", { detail: { service: e.currentTarget.dataset.service, note: "From the checker" } }));
  });
}
