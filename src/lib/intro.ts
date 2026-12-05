// The full page intro plays once; later visits get a short square blink (see Loader.tsx).
export const INTRO_SEEN_KEY = "ps-intro-seen";

// Runs inline in <head> before paint: marks returning visitors so CSS shows the short
// loader instead of the full intro (see .loader-full / .loader-quick in globals.css).
export const introScript = `try{if(localStorage.getItem(${JSON.stringify(INTRO_SEEN_KEY)}))document.documentElement.classList.add("intro-seen")}catch(e){}`;
