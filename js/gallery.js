// Sample projects: a swipeable track plus a <dialog> that grows out of the card (FLIP)
// and shrinks back into it on close. Focus returns to the card.

import { EASE, reduced } from "./motion.js";

export function initGallery() {
  const track = document.getElementById("track");
  const dlg = document.getElementById("projDialog");
  const cfgEl = document.getElementById("projCfg");
  if (!track || !dlg || !cfgEl) return;
  const data = JSON.parse(cfgEl.textContent);
  const prev = document.getElementById("workPrev");
  const next = document.getElementById("workNext");
  let opener = null;
  let closing = false;

  // Prev / next with aria-disabled at the ends.
  const step = () => {
    const card = track.querySelector("li");
    return card ? card.getBoundingClientRect().width + 16 : 300;
  };
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth - 4;
    prev?.setAttribute("aria-disabled", String(track.scrollLeft <= 4));
    next?.setAttribute("aria-disabled", String(track.scrollLeft >= max));
  };
  prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: reduced() ? "auto" : "smooth" }));
  next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: reduced() ? "auto" : "smooth" }));
  track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
  requestAnimationFrame(sync);

  const fill = (p) => {
    dlg.querySelector("img").src = p.img;
    dlg.querySelector("img").srcset = p.srcset;
    dlg.querySelector("img").alt = p.alt;
    dlg.querySelector("#pdTag").textContent = p.tag;
    dlg.querySelector("#pdTitle").textContent = p.title;
    dlg.querySelector("#pdDesc").textContent = p.desc;
    const dl = dlg.querySelector("dl");
    dl.innerHTML = "";
    p.facts.forEach(([k, v]) => {
      const d = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      d.append(dt, dd);
      dl.append(d);
    });
    dlg.querySelector("[data-like]").dataset.service = p.service;
  };

  // 4) Pose to pose: FLIP from the card image to the dialog.
  const flip = (fromEl, open) => {
    if (reduced() || !fromEl) return Promise.resolve();
    const a = fromEl.getBoundingClientRect();
    const b = dlg.getBoundingClientRect();
    const from = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;
    const kf = open ? [{ transform: from, opacity: 0.6 }, { transform: "none", opacity: 1 }] : [{ transform: "none", opacity: 1 }, { transform: from, opacity: 0 }];
    const body = dlg.querySelector(".pdialog__body");
    if (open) body.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 160, easing: EASE.out, fill: "backwards" });
    return dlg.animate(kf, { duration: open ? 420 : 300, easing: open ? EASE.inout : EASE.in }).finished.catch(() => {});
  };

  track.addEventListener("click", (e) => {
    const card = e.target.closest(".proj");
    if (!card) return;
    opener = card;
    fill(data[Number(card.dataset.i)]);
    dlg.showModal();
    flip(card.querySelector(".proj__img"), true);
  });

  const close = async () => {
    if (closing || !dlg.open) return;
    closing = true;
    await flip(opener?.querySelector(".proj__img"), false);
    dlg.close();
    closing = false;
  };
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  dlg.addEventListener("close", () => opener?.focus());
  dlg.querySelector(".pdialog__close").addEventListener("click", close);
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) close();
  });
  dlg.querySelector("[data-like]").addEventListener("click", async (e) => {
    const service = e.currentTarget.dataset.service;
    await close();
    document.dispatchEvent(new CustomEvent("prefill", { detail: { service, note: `Like the "${dlg.querySelector("#pdTitle").textContent}" sample` } }));
  });
}
