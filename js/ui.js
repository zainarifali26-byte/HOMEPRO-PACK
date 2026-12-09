// Menu sheet, FAQ accordion, ZIP check, scroll spy.

import { EASE, anim, reduced } from "./motion.js";
import { announce } from "./quote-state.js";

// 5) Follow-through: the panel overshoots a little, then links follow in a stagger.
export function initMenu() {
  const btn = document.getElementById("burger");
  const sheet = document.getElementById("sheet");
  if (!btn || !sheet) return;
  const panel = sheet.querySelector(".sheet__panel");
  const bg = sheet.querySelector(".sheet__bg");
  const closeBtn = sheet.querySelector("[data-close]");
  let open = false;

  const focusables = () => [...panel.querySelectorAll("a[href], button:not([disabled])")];
  const trap = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key !== "Tab") return;
    const f = focusables();
    if (e.shiftKey && document.activeElement === f[0]) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
      e.preventDefault();
      f[0].focus();
    }
  };

  function setOpen(v, returnFocus = true) {
    if (v === open) return;
    open = v;
    btn.setAttribute("aria-expanded", String(v));
    document.body.classList.toggle("menu-open", v);
    document.documentElement.style.overflow = v ? "hidden" : "";
    if (v) {
      sheet.hidden = false;
      sheet.classList.add("is-open");
      if (reduced()) {
        panel.style.transform = "none";
        bg.style.opacity = 1;
      } else {
        bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE.out, fill: "forwards" });
        panel.animate([{ transform: "translateX(105%)" }, { transform: "translateX(-1.5%)", offset: 0.7 }, { transform: "translateX(0)" }], {
          duration: 480,
          easing: EASE.out,
          fill: "forwards",
        });
        panel.querySelectorAll(".sheet__link").forEach((a, i) =>
          a.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "translateX(-3px)", offset: 0.75 }, { opacity: 1, transform: "none" }], {
            duration: 380,
            delay: 160 + i * 50,
            easing: EASE.out,
            fill: "backwards",
          }),
        );
      }
      document.addEventListener("keydown", trap);
      requestAnimationFrame(() => focusables()[1]?.focus());
    } else {
      document.removeEventListener("keydown", trap);
      const done = () => {
        sheet.classList.remove("is-open");
        sheet.hidden = true;
        panel.getAnimations().forEach((a) => a.cancel());
        bg.getAnimations().forEach((a) => a.cancel());
        panel.style.transform = "";
        bg.style.opacity = "";
      };
      if (reduced()) done();
      else {
        bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: EASE.in, fill: "forwards" });
        panel.animate([{ transform: "translateX(0)" }, { transform: "translateX(105%)" }], { duration: 260, easing: EASE.in, fill: "forwards" }).finished.then(done, done);
      }
      if (returnFocus) btn.focus();
    }
  }
  btn.addEventListener("click", () => setOpen(!open));
  closeBtn?.addEventListener("click", () => setOpen(false));
  bg.addEventListener("click", () => setOpen(false));
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false, false)));
  matchMedia("(min-width: 1000px)").addEventListener("change", (e) => e.matches && setOpen(false, false));
}

// 9) Snappy accordion: grid-rows 0fr → 1fr in 240ms.
export function initFaq() {
  document.querySelectorAll(".faq__q").forEach((q) => {
    q.addEventListener("click", () => {
      const item = q.closest(".faq__item");
      const on = q.getAttribute("aria-expanded") !== "true";
      q.setAttribute("aria-expanded", String(on));
      item.classList.toggle("is-open", on);
      item.querySelector(".faq__a").setAttribute("aria-hidden", String(!on));
    });
  });
}

export function initZip() {
  const form = document.getElementById("zipForm");
  if (!form) return;
  const input = form.querySelector("input");
  const msg = document.getElementById("zipMsg");
  const zips = (form.dataset.zips || "").split(",");
  const area = form.dataset.area;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim();
    msg.className = "zip__msg";
    msg.innerHTML = "";
    const icon = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const text = document.createElement("span");
    if (!/^\d{5}$/.test(v)) {
      msg.classList.add("is-no");
      text.textContent = "Enter a 5-digit ZIP code.";
      msg.innerHTML = icon("M12 8v5M12 16.5v.5M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z");
      msg.append(text);
      input.setAttribute("aria-invalid", "true");
      anim(input, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 260, easing: EASE.out });
      input.focus();
      return;
    }
    input.setAttribute("aria-invalid", "false");
    const ok = zips.some((z) => v.startsWith(z));
    msg.classList.add(ok ? "is-ok" : "is-no");
    msg.innerHTML = icon(ok ? "M20 6 9 17l-5-5" : "M12 8v5M12 16.5v.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z");
    text.textContent = ok ? `Good news: ${v} is in our ${area} service area.` : `${v} is outside our ${area} area for now. Send a request anyway and we will tell you who we trust nearby.`;
    msg.append(text);
    if (ok) {
      const go = document.createElement("button");
      go.type = "button";
      go.className = "link-btn";
      go.style.color = "inherit";
      go.style.minHeight = "auto";
      go.textContent = "Start my estimate";
      go.addEventListener("click", () => document.dispatchEvent(new CustomEvent("prefill", { detail: { zip: v } })));
      text.append(" ", go);
    }
    announce(text.textContent);
  });
}

export function initSpy() {
  const links = [...document.querySelectorAll(".nav a[href^='#']")];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        map.get(en.target.id)?.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  map.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}
