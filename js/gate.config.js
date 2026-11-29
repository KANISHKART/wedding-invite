/* ==========================================================
   GATE SECTION – CONFIG  (the only file you need to edit)
   ----------------------------------------------------------
   Units:  "% W" = % of the screen/column WIDTH
           "% H" = % of the screen/column HEIGHT
   Tip:    add  ?debug  to the page URL (index.html?debug) to see
           red outlines around the panels and seal while tuning.
   ========================================================== */
window.GATE_CONFIG = {

  /* ---------- BACKGROUNDS ---------- */
  art: {
    paper:      "",                   // texture behind the doors (set "" for plain colour)
    paperColor: "#f6ecd6",            // warm ivory seen behind the doors while they open
    paperSize:  512
  },

  /* ---------- THE GATE ARTWORK (one image, split into left + right doors) ---------- */
  gate: {
    src: "assets/gate/Gate (2).png"      // full gate image. Left half = left door, right half = right door.
                                 // Best: portrait art (about 1:2), key subject in the centre, symmetrical.
  },

  /* ---------- LEFT DOOR ---------- */
  left: {
    fit:    "split",    // door = left half of gate.src, fills its half of the screen
    tolerance: 0.15,    // 0.15 = screen shape may differ up to 15% from the artwork before edges are trimmed
    width:  50.6,       // % W   a hair over 50 so no gap shows at the centre seam
    height: 100,        // % H   full screen height
    scale:  1,
    x: 0,
    y: 50,
    focusY: 0.5,        // vertical focus when the screen is taller/shorter than the artwork
    hingeX: 0,          // door swings from its outer-left edge
    trim: false,        // artwork is opaque, nothing to trim
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    flip: false
  },

  /* ---------- RIGHT DOOR ---------- */
  right: {
    fit:    "split",    // door = right half of gate.src
    tolerance: 0.15,
    width:  50,
    height: 100,
    scale:  1,
    x: 0,
    y: 50,
    focusY: 0.5,
    hingeX: 100,        // door swings from its outer-right edge
    trim: false,
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    flip: false
  },

  /* ---------- SEAL ---------- */
  seal: {
    src:    "assets/gate/seal.webp",
    width:  28,         // % W   visible width of the seal
    x:      50,         // % W   centre position (50 = middle)
    y:      61,         // % H   centre position
    attach: "right",    // "right" (rides on right door) | "left" | "free" (stays centre, shrinks + fades)
    trim:   false,
    crop:   { top: 0, right: 0, bottom: 0, left: 0 },
    hint:   true        // soft pulsing ring that says "tap me"
  },

  /* ---------- MOTION ---------- */
  motion: {
    duration:    1.85,                 // smooth, unhurried door swing
    easing:      [0.55, 0.05, 0.3, 1], // cubic-bezier
    openAngle:   84,                   // how far the doors swing (90 = edge-on)
    perspective: 1100,                 // px – lower = stronger 3D
    sway:        1.2,                  // idle breathing in degrees (0 = off)
    swayPeriod:  5.5                   // seconds per breath
  },

  /* ---------- SHADING WHILE OPENING ---------- */
  shading: {
    left:  { tone: "dark",  amount: 0.35 },   // "light" | "dark", amount 0–1 (0 = no shading)
    right: { tone: "dark",  amount: 0.50 }
  },

  /* ---------- DROP SHADOW ON PAPER ---------- */
  shadow: { opacity: 0.25, blur: 6, offsetX: 3, offsetY: 0 },

  /* ---------- AFTER OPENING ---------- */
  after: {
    fadeOut: 0.2                 // seconds the doors/seal take to vanish; the paper stays
  },

  debug: false
};
