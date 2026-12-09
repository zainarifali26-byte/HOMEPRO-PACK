import { initPress, initMagnetic, initReveal, initScroll } from "./motion.js";
import { initQuoteState } from "./quote-state.js";
import { initEstimator } from "./estimator.js";
import { initChecker } from "./checker.js";
import { initGallery } from "./gallery.js";
import { initForm } from "./form.js";
import { initMenu, initFaq, initZip, initSpy } from "./ui.js";

const safe = (fn) => {
  try {
    fn();
  } catch (err) {
    console.error(err);
  }
};
[initPress, initQuoteState, initForm, initEstimator, initChecker, initGallery, initMenu, initFaq, initZip, initSpy, initMagnetic, initReveal, initScroll].forEach(safe);
