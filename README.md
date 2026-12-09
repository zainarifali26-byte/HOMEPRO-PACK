# HomePro Pack

Three premium, mobile-first lead generation website concepts for US home service companies:

- **Halden Roofing** (Dallas–Fort Worth): roof price estimator, storm damage checker, materials, insurance claim help
- **Kestrel Heating & Air** (Phoenix): AC replacement estimator with yearly running cost, AC trouble checker, systems
- **Tidewell Plumbing** (Atlanta): plumbing price guide, emergency triage checker, water heater options

**Live:** https://homepro-pack.vercel.app

All three brands are concepts. Companies, phone numbers, prices and projects are examples, and the forms send nothing.

## Features (every site)

ZIP service-area check, "add to quote" from services and options (flies into a quote counter), price estimator, problem checker with urgency gauge and first-aid steps, sample project gallery with a detail view that grows out of the card, process timeline, FAQ, 3-step quote form with inline errors and an honest success screen, mobile action bar.

## Motion

CSS and the Web Animations API, no libraries: squash on primary buttons, wind-up arrows, staged service and option cards, FLIP project dialog, menu sheet with follow-through, arc fly-to-quote, pulsing urgency gauge, snappy accordions, success check draw with sparks, scroll reveal, smart header, number roll. Everything respects `prefers-reduced-motion`.

## Build

Plain HTML, CSS and ES modules. Pages are generated from `content/*.mjs` with `node build/build.mjs`; the output is committed, so hosting is static.

Design and build: [Zain Ali Arif](https://zainaliarif.com). Photos: Unsplash (see `/credits/`).
