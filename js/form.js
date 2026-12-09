// 3-step quote form. Validates each step, explains errors under each field, and on
// the last step shows an honest success screen: this concept site sends nothing.

import { EASE, anim, windUp, reduced } from "./motion.js";
import { getItems, onChange, removeItem, announce } from "./quote-state.js";

export function initForm() {
  const form = document.getElementById("quoteForm");
  if (!form) return;
  const steps = [...form.querySelectorAll(".fstep")];
  const dots = [...form.querySelectorAll(".form__steps li")];
  const back = document.getElementById("fBack");
  const nextBtn = document.getElementById("fNext");
  const status = document.getElementById("fStatus");
  const done = document.getElementById("fDone");
  const zips = (form.dataset.zips || "").split(",");
  let cur = 0;
  let estimate = null;

  const rules = {
    service: (v) => (v ? "" : "Choose the service you need."),
    zip: (v) => (!/^\d{5}$/.test(v) ? "Enter a 5-digit ZIP code." : zips.some((z) => v.startsWith(z)) ? "" : `Sorry, ${v} is outside our service area.`),
    timing: (v) => (v ? "" : "Pick when you need us."),
    name: (v) => (v.trim().length >= 2 ? "" : "Enter your name."),
    phone: (v) => (v.replace(/\D/g, "").length >= 10 ? "" : "Enter a phone number with area code."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email like name@example.com."),
  };

  const fieldErr = (el, msg) => {
    const err = document.getElementById(`${el.name}-err`);
    if (err) err.textContent = msg;
    if (el.type === "radio") {
      form.querySelectorAll(`[name="${el.name}"]`).forEach((r) => r.setAttribute("aria-invalid", String(!!msg)));
    } else el.setAttribute("aria-invalid", String(!!msg));
  };
  const valueOf = (name) => {
    const el = form.elements[name];
    if (!el) return "";
    return el.value ?? "";
  };
  const checkStep = (i) => {
    let first = null;
    steps[i].querySelectorAll("[data-rule]").forEach((el) => {
      if (el.type === "radio" && el !== form.querySelector(`[name="${el.name}"]`)) return;
      const msg = rules[el.dataset.rule](valueOf(el.name));
      fieldErr(el, msg);
      if (msg && !first) first = el;
    });
    return first;
  };
  // Re-check only the field being corrected; never move focus while typing.
  form.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.rule && el.getAttribute("aria-invalid") === "true") fieldErr(el, rules[el.dataset.rule](valueOf(el.name)));
  });
  form.addEventListener("change", (e) => {
    const el = e.target;
    if (el.type === "radio" && el.dataset.rule) fieldErr(el, rules[el.dataset.rule](valueOf(el.name)));
  });

  const show = (i, dir = 1) => {
    const from = steps[cur];
    cur = i;
    steps.forEach((s, k) => (s.hidden = k !== i));
    dots.forEach((d, k) => {
      d.classList.toggle("is-done", k < i);
      if (k === i) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    back.hidden = i === 0;
    nextBtn.querySelector(".fNext__t").textContent = i === steps.length - 1 ? "Request my free estimate" : "Continue";
    if (from !== steps[i]) {
      anim(steps[i], [{ opacity: 0, transform: `translateX(${18 * dir}px)` }, { opacity: 1, transform: "none" }], { duration: 240, easing: EASE.out });
      steps[i].querySelector("h3").focus({ preventScroll: true });
    }
    status.textContent = "";
  };

  const shake = (el) =>
    anim(el.closest(".ff") || el, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }], {
      duration: 260,
      easing: EASE.out,
    });

  nextBtn.addEventListener("click", async () => {
    const bad = checkStep(cur);
    if (bad) {
      const n = steps[cur].querySelectorAll('[aria-invalid="true"]').length;
      status.textContent = `Please fix ${n > 1 ? "the highlighted fields" : "the highlighted field"}.`;
      shake(bad);
      bad.focus();
      return;
    }
    await windUp(nextBtn.querySelector(".arrow"));
    if (cur < steps.length - 1) return show(cur + 1, 1);
    finish();
  });
  back.addEventListener("click", () => show(cur - 1, -1));

  const finish = () => {
    form.querySelector(".form__body").hidden = true;
    done.hidden = false;
    const first = valueOf("name").trim().split(" ")[0];
    done.querySelector("[data-first]").textContent = first;
    done.classList.add("is-in");
    done.querySelector("h3").focus();
    announce("Request prepared. This is a concept site, so nothing was sent.");
    burst(done);
  };
  document.getElementById("fAgain")?.addEventListener("click", () => {
    done.hidden = true;
    done.classList.remove("is-in");
    form.querySelector(".form__body").hidden = false;
    show(0, -1);
  });

  // 10) Exaggerated feedback on success: check draws and sparks burst once.
  const burst = (host) => {
    if (reduced()) return;
    for (let i = 0; i < 8; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      s.setAttribute("aria-hidden", "true");
      host.append(s);
      const ang = (i / 8) * Math.PI * 2;
      s.animate(
        [
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(ang) * 70}px), calc(-50% + ${Math.sin(ang) * 70}px)) scale(.3)`, opacity: 0 },
        ],
        { duration: 550, easing: EASE.out, delay: 200 },
      ).finished.then(() => s.remove(), () => s.remove());
    }
  };

  // Picked items from services, options and the checker.
  const picked = document.getElementById("fPicked");
  const pickedNone = document.getElementById("fPickedNone");
  const renderPicked = (list) => {
    picked.innerHTML = "";
    list.forEach((it) => {
      const li = document.createElement("li");
      li.textContent = it.label;
      const x = document.createElement("button");
      x.type = "button";
      x.setAttribute("aria-label", `Remove ${it.label}`);
      x.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      x.addEventListener("click", () => {
        removeItem(it.id);
        announce(`Removed ${it.label}.`);
      });
      li.append(x);
      picked.append(li);
    });
    pickedNone.hidden = list.length > 0;
  };
  onChange(renderPicked);
  renderPicked(getItems());

  const estOut = document.getElementById("fEstimate");
  document.addEventListener("estimate", (e) => {
    estimate = e.detail;
    if (estOut) {
      const f = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
      estOut.textContent = `${f.format(Math.round(estimate.low / 10) * 10)} – ${f.format(Math.round(estimate.high / 10) * 10)}`;
    }
  });

  // Prefill from the checker, gallery or ZIP card, then scroll to the form.
  document.addEventListener("prefill", (e) => {
    const { service, zip, note } = e.detail || {};
    if (service) {
      const sel = form.elements.service;
      const opt = [...sel.options].find((o) => o.value === service || o.text === service);
      if (opt) sel.value = opt.value;
      fieldErr(sel, "");
    }
    if (zip) form.elements.zip.value = zip;
    if (note && !form.elements.message.value) form.elements.message.value = note + ". ";
    if (!done.hidden) {
      done.hidden = true;
      done.classList.remove("is-in");
      form.querySelector(".form__body").hidden = false;
    }
    if (cur !== 0) show(0, -1);
    document.getElementById("quote").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    setTimeout(() => (service ? form.elements.zip : form.elements.service).focus({ preventScroll: true }), reduced() ? 0 : 500);
  });

  show(0);
}
