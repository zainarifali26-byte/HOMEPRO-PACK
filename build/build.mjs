// Builds the static pages from the niche content files.
// Run: node build/build.mjs   (output: roofing/, hvac/, plumbing/ and index.html)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { icon } from "./icons.mjs";
import roof from "../content/roof.mjs";
import hvac from "../content/hvac.mjs";
import plumb from "../content/plumb.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://homepro-pack.vercel.app";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const NICHES = [roof, hvac, plumb];

const srcset = (k, slot, ws) => ws.map((w) => `/img/${k}/${slot}-${w}.webp ${w}w`).join(", ");
const CARD = [480, 800, 1200];
const img = (k, slot, alt, sizes, cls = "", lazy = true) =>
  `<img src="/img/${k}/${slot}-800.webp" srcset="${srcset(k, slot, CARD)}" sizes="${sizes}" width="800" height="576" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ""}${cls ? ` class="${cls}"` : ""} />`;

function head(c, title, desc, url, og) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="theme-color" content="${c.themeColor}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}${og}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/css/style.css" />
    <script src="/js/flag.js"></script>`;
}

const field = (f) => {
  if (f.type === "range")
    return `<div class="field">
              <div class="field__top"><label for="f-${f.name}">${esc(f.label)}</label><output for="f-${f.name}">${f.value}</output></div>
              <input type="range" id="f-${f.name}" name="${f.name}" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.value}" data-unit="${esc(f.unit || "")}" />
              ${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ""}
            </div>`;
  return `<fieldset class="field">
              <legend>${esc(f.label)}</legend>
              <div class="seg">
                ${f.options.map((o, i) => `<label><input type="radio" name="${f.name}" value="${o.value}"${(o.checked ?? i === 0) ? " checked" : ""} /><span>${esc(o.label)}</span></label>`).join("\n                ")}
              </div>
              ${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ""}
            </fieldset>`;
};

function page(c) {
  const k = c.key;
  const url = `${SITE}/${c.slug}/`;
  const nav = [
    ["services", "Services"],
    ["estimate", "Estimate"],
    ["check", c.check.navLabel],
    ["work", "Our work"],
    ["faq", "FAQ"],
  ];
  const projCfg = c.work.items.map((p) => ({
    title: p.title,
    tag: p.tag,
    desc: p.desc,
    facts: p.facts,
    service: p.service,
    alt: p.alt,
    img: `/img/${k}/${p.img}-1200.webp`,
    srcset: srcset(k, p.img, CARD),
  }));
  const checkCfg = { symptoms: c.check.symptoms };
  const others = NICHES.filter((n) => n !== c);

  return `${head(c, c.title, c.desc, url, `/img/${k}/og.jpg`)}
  </head>
  <body class="${c.theme}" data-niche="${k}">
    <a class="skip" href="#main">Skip to content</a>
    <div class="progress" id="progress" aria-hidden="true"></div>

    <header class="header" id="header">
      <div class="wrap header__in">
        <a class="brand" href="#top">
          <span class="brand__mark">${icon(c.mark)}</span>
          <span>${esc(c.name)}</span>
        </a>
        <nav class="nav" aria-label="Main">
          ${nav.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("\n          ")}
        </nav>
        <span class="header__phone">${icon("phone")}<span>${c.phone}</span></span>
        <a class="qpill" href="#quote" data-qpill hidden><span class="qpill__n">0</span><span>Quote</span></a>
        <a class="btn btn--primary btn--sm header__cta" href="#quote">Free estimate</a>
        <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Menu">${icon("menu")}</button>
      </div>
    </header>

    <div class="sheet" id="sheet" hidden>
      <div class="sheet__bg"></div>
      <div class="sheet__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="sheet__top">
          <span class="brand"><span class="brand__mark">${icon(c.mark)}</span><span>${esc(c.name)}</span></span>
          <button class="burger" type="button" data-close aria-label="Close menu">${icon("x")}</button>
        </div>
        ${nav.map(([id, t]) => `<a class="sheet__link" href="#${id}">${esc(t)} ${icon("arrow")}</a>`).join("\n        ")}
        <a class="sheet__link" href="#quote">Free estimate ${icon("arrow")}</a>
        <div class="sheet__foot">
          <span>${icon("phone")} ${c.phone} (concept number)</span>
          <span>${esc(c.hours)}</span>
        </div>
      </div>
    </div>

    <main id="main" tabindex="-1">
      <section class="hero" id="top" style="--hero-pos: ${c.heroPos}">
        <div class="hero__media">
          <img src="/img/${k}/hero-1400.webp" srcset="${srcset(k, "hero", [640, 960, 1400, 1800])}" sizes="100vw" width="1400" height="${Math.round(1400 / c.heroRatio)}" alt="${esc(c.heroAlt)}" fetchpriority="high" />
        </div>
        <div class="wrap hero__grid">
          <div>
            <span class="eyebrow"><span class="eyebrow__dot"></span>${esc(c.eyebrow)}</span>
            <h1>${c.h1}</h1>
            <p class="hero__lead">${esc(c.lead)}</p>
            <div class="hero__ctas">
              <a class="btn btn--primary" href="#quote" data-magnetic>Get my free estimate ${icon("arrow", "ico arrow")}</a>
              <a class="btn btn--ghost-dark" href="#check">${esc(c.check.cta)}</a>
            </div>
            <ul class="chips">
              ${c.chips.map((t) => `<li>${icon("check")}${esc(t)}</li>`).join("\n              ")}
            </ul>
          </div>
          <form class="zip" id="zipForm" data-zips="${c.zips.join(",")}" data-area="${esc(c.area)}" novalidate>
            <h2>Do we serve your street?</h2>
            <p>${esc(c.zipText)}</p>
            <div class="zip__row">
              <label class="sr-only" for="zipIn">ZIP code</label>
              <input id="zipIn" name="zipcheck" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="ZIP code" />
              <button class="btn btn--primary" type="submit">Check</button>
            </div>
            <p class="zip__msg" id="zipMsg" role="status"></p>
          </form>
        </div>
      </section>

      <section class="strip" aria-label="What you can count on">
        <div class="wrap">
          <ul class="strip__list">
            ${c.commitments.map((m) => `<li class="reveal">${icon(m.icon)}<div><strong>${esc(m.t)}</strong><span>${esc(m.s)}</span></div></li>`).join("\n            ")}
          </ul>
        </div>
      </section>

      <section class="section" id="services" aria-labelledby="svcTitle">
        <div class="wrap">
          <header class="section-head reveal">
            <span class="eyebrow">Services</span>
            <h2 id="svcTitle">${c.services.h2}</h2>
            <p>${esc(c.services.p)}</p>
          </header>
          <ul class="services">
            ${c.services.items
              .map(
                (s) => `<li class="svc reveal">
              <span class="svc__icon">${icon(s.icon)}</span>
              <h3>${esc(s.t)}</h3>
              <p>${esc(s.p)}</p>
              <div class="svc__more"><div><ul>${s.more.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div></div>
              <div class="svc__foot">
                <span class="svc__from">From <b>${esc(s.from)}</b></span>
                <button class="btn btn--sm add-btn" type="button" data-add="${s.id}" data-name="${esc(s.t)}" aria-pressed="false">${icon("plus")}<span class="add-btn__t">Add to quote</span></button>
              </div>
            </li>`,
              )
              .join("\n            ")}
          </ul>
        </div>
      </section>

      <section class="section dark" id="estimate" aria-labelledby="estTitle" style="background: var(--ink-2)">
        <div class="wrap">
          <header class="section-head reveal">
            <span class="eyebrow">Price estimator</span>
            <h2 id="estTitle">${c.est.h2}</h2>
            <p>${esc(c.est.p)}</p>
          </header>
          <div class="est">
            <form class="panel" id="estForm" style="color: var(--ink)" aria-label="Estimator inputs">
            ${c.est.fields.map(field).join("\n            ")}
            </form>
            <div class="result reveal" aria-live="polite" aria-atomic="false">
              <div>
                <p class="result__label">${esc(c.est.resultLabel)}</p>
                <p class="result__price"><span id="estLow">$0</span> – <span id="estHigh">$0</span></p>
              </div>
              <ul class="result__metrics">
                ${c.est.metrics.map((m) => `<li><b data-m="${m.k}">–</b><small>${esc(m.label)}</small></li>`).join("\n                ")}
              </ul>
              <div class="bars" id="estBars" aria-label="Where the money goes"></div>
              <p class="result__note">${esc(c.est.note)}</p>
              <a class="btn btn--primary" href="#quote">Lock in a real quote ${icon("arrow", "ico arrow")}</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="check" aria-labelledby="checkTitle">
        <div class="wrap">
          <header class="section-head reveal">
            <span class="eyebrow">${esc(c.check.eyebrow)}</span>
            <h2 id="checkTitle">${c.check.h2}</h2>
            <p>${esc(c.check.p)}</p>
          </header>
          <div class="check">
            <div class="check__media reveal">${img(k, "check", c.check.alt, "(min-width: 1000px) 40vw, 100vw")}</div>
            <div class="panel reveal">
              <form id="checkForm" novalidate>
                <fieldset style="border: 0; padding: 0">
                  <legend class="field__label">${esc(c.check.q)}</legend>
                  <ul class="symptoms">
                    ${c.check.symptoms.map((s) => `<li class="symptom"><input type="checkbox" id="s-${s.id}" value="${s.id}" /><span><span class="box">${icon("check")}</span><label for="s-${s.id}">${esc(s.label)}</label></span></li>`).join("\n                    ")}
                  </ul>
                </fieldset>
                <button class="btn btn--primary" type="submit" aria-disabled="true">See what it means ${icon("arrow", "ico arrow")}</button>
                <p class="check-empty" id="checkEmpty" hidden>Tick at least one thing you have noticed.</p>
              </form>
              <div class="verdict" id="verdict" tabindex="-1" hidden>
                <div class="verdict__top">
                  <div class="gauge" aria-hidden="true"><svg viewBox="0 0 76 76"><circle class="g-bg" cx="38" cy="38" r="32" /><circle class="g-fg" cx="38" cy="38" r="32" /></svg><b>1/4</b></div>
                  <div>
                    <p class="verdict__lvl">–</p>
                    <p class="verdict__svc"></p>
                  </div>
                </div>
                <div>
                  <p class="field__label">What to do right now</p>
                  <ol></ol>
                </div>
                <div class="verdict__actions">
                  <button class="btn btn--primary btn--sm" type="button" data-book>Book this visit ${icon("arrow", "ico arrow")}</button>
                </div>
                <p class="hint">This checker gives general guidance only. If you smell gas, see sparks or water near electrics, leave the area and call 911.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="options" aria-labelledby="optTitle" style="padding-top: 0">
        <div class="wrap">
          <header class="section-head reveal">
            <span class="eyebrow">${esc(c.options.eyebrow)}</span>
            <h2 id="optTitle">${c.options.h2}</h2>
            <p>${esc(c.options.p)}</p>
          </header>
          <ul class="options">
            ${c.options.items
              .map(
                (o) => `<li class="opt reveal">
              <div class="opt__img">${img(k, o.img, o.alt, "(min-width: 700px) 33vw, 100vw")}</div>
              <div class="opt__body">
                <span class="opt__tag">${esc(o.tag)}</span>
                <h3>${esc(o.t)}</h3>
                <ul>${o.points.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}</ul>
                <div class="opt__foot">
                  <span class="opt__price">Typical <b>${esc(o.from)}</b></span>
                  <button class="btn btn--sm add-btn" type="button" data-add="${o.id}" data-name="${esc(o.t)}" aria-pressed="false">${icon("plus")}<span class="add-btn__t">Add to quote</span></button>
                </div>
              </div>
            </li>`,
              )
              .join("\n            ")}
          </ul>
        </div>
      </section>

      <section class="section dark" id="work" aria-labelledby="workTitle">
        <div class="wrap">
          <div class="work__head section-head reveal" style="max-width: none">
            <div style="max-width: 640px">
              <span class="eyebrow">Sample projects</span>
              <h2 id="workTitle">${c.work.h2}</h2>
              <p>${esc(c.work.p)}</p>
            </div>
            <div class="work__nav">
              <button class="icon-btn" id="workPrev" type="button" aria-label="Previous projects" aria-controls="track">${icon("left")}</button>
              <button class="icon-btn" id="workNext" type="button" aria-label="Next projects" aria-controls="track">${icon("arrow")}</button>
            </div>
          </div>
          <ul class="track" id="track" tabindex="0" aria-label="Sample projects, scroll sideways">
            ${c.work.items
              .map(
                (p, i) => `<li><button class="proj" type="button" data-i="${i}" aria-haspopup="dialog">
              <span class="proj__img">${img(k, p.img, p.alt, "(min-width: 700px) 380px, 82vw")}</span>
              <span class="proj__body"><small>${esc(p.tag)}</small><strong>${esc(p.title)}</strong><span class="proj__open">See the details ${icon("arrow")}</span></span>
            </button></li>`,
              )
              .join("\n            ")}
          </ul>
          <p class="work__note">Sample projects for this concept site. Photos are stock images from Unsplash.</p>
        </div>
      </section>

      <section class="section" id="process" aria-labelledby="procTitle">
        <div class="wrap process-grid">
          <header class="section-head reveal">
            <span class="eyebrow">How it works</span>
            <h2 id="procTitle">${c.process.h2}</h2>
            <p>${esc(c.process.p)}</p>
          </header>
          <ol class="steps">
            <span class="steps__line" aria-hidden="true"></span>
            ${c.process.steps.map((s) => `<li class="reveal"><h3>${esc(s.t)}</h3><p>${esc(s.p)}</p></li>`).join("\n            ")}
          </ol>
        </div>
      </section>

      <section class="section" aria-labelledby="crewTitle" style="padding-top: 0">
        <div class="wrap">
          <div class="crew reveal">
            <div class="crew__img">${img(k, "crew", c.crew.alt, "(min-width: 700px) 50vw, 100vw")}</div>
            <div class="crew__body">
              <span class="eyebrow">Our promise</span>
              <h2 id="crewTitle">${c.crew.h2}</h2>
              <p>${esc(c.crew.p)}</p>
              <ul class="crew__list">${c.crew.list.map((t) => `<li>${icon("shield")}<span>${esc(t)}</span></li>`).join("")}</ul>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="faq" aria-labelledby="faqTitle" style="padding-top: 0">
        <div class="wrap">
          <header class="section-head reveal">
            <span class="eyebrow">FAQ</span>
            <h2 id="faqTitle">${c.faq.h2}</h2>
          </header>
          <div class="faq">
            ${c.faq.items
              .map(
                (f, i) => `<div class="faq__item reveal">
              <h3><button class="faq__q" type="button" aria-expanded="false" aria-controls="fa-${i}" id="fq-${i}">${esc(f.q)} ${icon("plus")}</button></h3>
              <div class="faq__a" id="fa-${i}" role="region" aria-labelledby="fq-${i}" aria-hidden="true"><div><p>${esc(f.a)}</p></div></div>
            </div>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section dark quote" id="quote" aria-labelledby="quoteTitle">
        <div class="quote__bg" aria-hidden="true"><img src="/img/${k}/cta-1000.webp" srcset="${srcset(k, "cta", [640, 1000, 1600])}" sizes="100vw" alt="" loading="lazy" decoding="async" width="1000" height="667" /></div>
        <div class="wrap quote__grid">
          <div class="quote__intro reveal">
            <span class="eyebrow">Free estimate</span>
            <h2 id="quoteTitle" class="section-head" style="margin: 12px 0 0; font-size: clamp(1.9rem, 4.6vw, 3rem)">${c.quote.h2}</h2>
            <p>${esc(c.quote.p)}</p>
            <ul class="crew__list">${c.quote.list.map((t) => `<li>${icon("check")}<span>${esc(t)}</span></li>`).join("")}</ul>
          </div>
          <form class="form reveal" id="quoteForm" data-zips="${c.zips.join(",")}" novalidate aria-labelledby="quoteTitle">
            <div class="form__body">
              <ol class="form__steps">
                <li aria-current="step">1. The job</li>
                <li>2. Details</li>
                <li>3. Contact</li>
              </ol>
              <div class="fstep">
                <h3 tabindex="-1">What do you need?</h3>
                <div class="ff">
                  <label for="q-service">Service</label>
                  <select id="q-service" name="service" data-rule="service" aria-describedby="service-err">
                    <option value="">Choose a service</option>
                    ${c.quote.services.map((s) => `<option>${esc(s)}</option>`).join("\n                    ")}
                  </select>
                  <p class="ff__err" id="service-err"></p>
                </div>
                <div class="ff">
                  <label for="q-zip">ZIP code of the property</label>
                  <input id="q-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" data-rule="zip" aria-describedby="zip-err" />
                  <p class="ff__err" id="zip-err"></p>
                </div>
              </div>
              <div class="fstep" hidden>
                <h3 tabindex="-1">A few details</h3>
                <div class="ff">
                  <span class="ff__label">Added to your quote</span>
                  <ul class="picked" id="fPicked"></ul>
                  <p class="hint" id="fPickedNone">Nothing yet. Use "Add to quote" on any service or option, or skip this.</p>
                </div>
                <div class="ff">
                  <span class="ff__label">Your estimator range</span>
                  <p id="fEstimate" style="font-weight: 600">Move the estimator to see a range.</p>
                </div>
                <fieldset class="ff" style="border: 0; padding: 0">
                  <legend class="ff__label">When do you need us?</legend>
                  <div class="seg" style="margin-top: 8px">
                    ${c.quote.timing.map((t) => `<label><input type="radio" name="timing" value="${esc(t)}" data-rule="timing" aria-describedby="timing-err" /><span>${esc(t)}</span></label>`).join("\n                    ")}
                  </div>
                  <p class="ff__err" id="timing-err"></p>
                </fieldset>
                <div class="ff">
                  <label for="q-msg">Anything we should know? <span class="hint">(optional)</span></label>
                  <textarea id="q-msg" name="message" rows="3"></textarea>
                </div>
              </div>
              <div class="fstep" hidden>
                <h3 tabindex="-1">How do we reach you?</h3>
                <div class="ff">
                  <label for="q-name">Full name</label>
                  <input id="q-name" name="name" autocomplete="name" data-rule="name" aria-describedby="name-err" />
                  <p class="ff__err" id="name-err"></p>
                </div>
                <div class="ff__row">
                  <div class="ff">
                    <label for="q-phone">Phone</label>
                    <input id="q-phone" name="phone" type="tel" autocomplete="tel" data-rule="phone" aria-describedby="phone-err" />
                    <p class="ff__err" id="phone-err"></p>
                  </div>
                  <div class="ff">
                    <label for="q-email">Email</label>
                    <input id="q-email" name="email" type="email" autocomplete="email" data-rule="email" aria-describedby="email-err" />
                    <p class="ff__err" id="email-err"></p>
                  </div>
                </div>
              </div>
              <div class="form__nav">
                <button class="btn" id="fBack" type="button" hidden>${icon("left")} Back</button>
                <button class="btn btn--primary" id="fNext" type="button"><span class="fNext__t">Continue</span> ${icon("arrow", "ico arrow")}</button>
              </div>
              <p class="form__status" id="fStatus" role="status"></p>
            </div>
            <div class="done" id="fDone" hidden>
              <svg class="done__check" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42" /><path d="M26 43l11 11 21-23" /></svg>
              <h3 tabindex="-1">Thanks, <span data-first></span>. Your request is ready.</h3>
              <p class="done__honest"><strong>Concept site:</strong> nothing was sent. On a live site this request would go straight to the office, and you would get a call back the same business day.</p>
              <button class="btn" id="fAgain" type="button">Start a new request</button>
            </div>
          </form>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="wrap">
        <div class="footer__grid">
          <div>
            <a class="brand" href="#top"><span class="brand__mark">${icon(c.mark)}</span><span>${esc(c.name)}</span></a>
            <p style="margin-top: 12px; max-width: 46ch">${esc(c.footer)}</p>
            <p style="margin-top: 12px">${c.phone} · ${esc(c.hours)}</p>
          </div>
          <div>
            <h3>On this page</h3>
            <ul>${nav.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}<li><a href="#quote">Free estimate</a></li></ul>
          </div>
          <div>
            <h3>More concept sites</h3>
            <ul>
              ${others.map((o) => `<li><a href="/${o.slug}/">${esc(o.name)} (${esc(o.kind)})</a></li>`).join("\n              ")}
              <li><a href="/">All three sites</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__legal">
          <p>${esc(c.name)} is a concept brand made to show a website design. The company, phone number, prices and projects are examples, and the forms do not send anything.</p>
          <p>Design and build: <a href="https://zainaliarif.com" rel="noopener">Zain Ali Arif</a>. Photos: <a href="/credits/">Unsplash photographers</a>.</p>
        </div>
      </div>
    </footer>

    <div class="mbar" id="mbar">
      <a class="btn btn--ghost-dark" href="#check">${esc(c.check.short)}</a>
      <a class="btn btn--primary" href="#quote">Free estimate ${icon("arrow", "ico arrow")}</a>
    </div>

    <dialog class="pdialog" id="projDialog" aria-labelledby="pdTitle" aria-describedby="pdDesc">
      <button class="pdialog__close" type="button" aria-label="Close project">${icon("x")}</button>
      <div class="pdialog__img"><img src="" alt="" width="1200" height="864" /></div>
      <div class="pdialog__body">
        <span class="eyebrow" id="pdTag"></span>
        <h3 id="pdTitle"></h3>
        <p id="pdDesc"></p>
        <dl></dl>
        <p class="hint">Status: sample project for a concept site.</p>
        <div class="pdialog__actions">
          <button class="btn btn--primary" type="button" data-like>Get a quote like this ${icon("arrow", "ico arrow")}</button>
        </div>
      </div>
    </dialog>

    <div class="toasts" id="toasts"></div>
    <p class="sr-only" id="live" aria-live="polite"></p>
    <script type="application/json" id="projCfg">${JSON.stringify(projCfg).replace(/</g, "\\u003c")}</script>
    <script type="application/json" id="checkCfg">${JSON.stringify(checkCfg).replace(/</g, "\\u003c")}</script>
    <script type="module" src="/js/main.js"></script>
  </body>
</html>
`;
}

function landing() {
  const c = { themeColor: "#10161c" };
  return `${head(c, "HomePro Pack: website concepts for roofing, HVAC and plumbing companies", "Three premium, mobile-first lead generation website concepts for US home service companies: roofing, HVAC and plumbing. Built by Zain Ali Arif.", `${SITE}/`, "/img/roof/og.jpg")}
  </head>
  <body class="t-pack">
    <a class="skip" href="#main">Skip to content</a>
    <header class="header is-solid" id="header">
      <div class="wrap header__in">
        <a class="brand" href="/"><span class="brand__mark">${icon("roof")}</span><span>HomePro Pack</span></a>
        <a class="btn btn--ghost-dark btn--sm" href="https://zainaliarif.com" rel="noopener">By Zain Ali Arif</a>
      </div>
    </header>
    <main id="main" tabindex="-1">
      <section class="pack-hero">
        <div class="wrap">
          <span class="eyebrow" style="color: var(--glow)"><span class="eyebrow__dot"></span>Concept websites</span>
          <h1>Websites that turn local searches into booked jobs.</h1>
          <p>Three lead generation sites for US home service companies. Each one has an instant price estimator, a problem checker, a service area check and a 3-step quote form, and is built mobile-first for homeowners on their phones.</p>
        </div>
      </section>
      <section class="section" aria-label="The three sites">
        <div class="wrap">
          <ul class="packs">
            ${NICHES.map(
              (n) => `<li class="reveal"><a class="pack ${n.theme}-c" href="/${n.slug}/">
              <span class="pack__img"><img src="/img/${n.key}/hero-960.webp" srcset="${srcset(n.key, "hero", [640, 960, 1400])}" sizes="(min-width: 700px) 33vw, 100vw" width="960" height="640" alt="${esc(n.heroAlt)}" /></span>
              <span class="pack__body">
                <span class="eyebrow" style="color: var(--accent-ink)">${esc(n.kind)} · ${esc(n.city)}</span>
                <h2>${esc(n.name)}</h2>
                <p>${esc(n.pitch)}</p>
                <span class="pack__go">Open the site ${icon("arrow")}</span>
              </span>
            </a></li>`,
            ).join("\n            ")}
          </ul>
          <p class="hint" style="margin-top: 24px">All three brands are concepts: the companies, numbers, prices and projects are examples, and the forms send nothing. Photos from Unsplash (<a href="/credits/">credits</a>).</p>
        </div>
      </section>
    </main>
    <footer class="footer" style="padding-bottom: 56px">
      <div class="wrap"><p>Design and build by <a href="https://zainaliarif.com" rel="noopener">Zain Ali Arif</a>. Want one for your company? Message me on Upwork or Fiverr.</p></div>
    </footer>
    <script type="module" src="/js/main.js"></script>
  </body>
</html>
`;
}

function credits() {
  const lines = fs.readFileSync(path.join(root, "build", "CREDITS.txt"), "utf8").trim().split("\n");
  const c = { themeColor: "#10161c" };
  return `${head(c, "Photo credits · HomePro Pack", "Photo credits for the HomePro Pack concept websites.", `${SITE}/credits/`, "/img/roof/og.jpg")}
  </head>
  <body class="t-pack">
    <a class="skip" href="#main">Skip to content</a>
    <main id="main" tabindex="-1" class="section"><div class="wrap">
      <h1 style="font-size: clamp(2rem, 5vw, 3rem); margin-bottom: 16px">Photo credits</h1>
      <p style="margin-bottom: 20px">All photos are from Unsplash and used under the Unsplash License. Thank you to these photographers.</p>
      <ul style="display: grid; gap: 6px">${lines
        .map((l) => {
          const m = l.match(/^[^:]+: (.+) (https\S+)$/);
          return m ? `<li><a href="${m[2]}" rel="noopener">${esc(m[1])}</a></li>` : "";
        })
        .join("")}</ul>
      <p style="margin-top: 24px"><a href="/">Back to HomePro Pack</a></p>
    </div></main>
  </body>
</html>
`;
}

for (const n of NICHES) {
  fs.mkdirSync(path.join(root, n.slug), { recursive: true });
  fs.writeFileSync(path.join(root, n.slug, "index.html"), page(n));
}
fs.writeFileSync(path.join(root, "index.html"), landing());
fs.mkdirSync(path.join(root, "credits"), { recursive: true });
fs.writeFileSync(path.join(root, "credits", "index.html"), credits());
console.log("built", NICHES.map((n) => n.slug).join(", "));
