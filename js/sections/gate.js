/* ==========================================================
   GATE SECTION – BEHAVIOUR
   Reads window.GATE_CONFIG (config.js). No libraries.
   Tap/click anywhere on the gate (or Enter/Space) opens it.
   Public API:  Gate.open()  Gate.reset()  Gate.seek(0..1)
   Events:      "gate:open" (starts)  "gate:opened" (finished)
   ========================================================== */
(function () {
  "use strict";

  var C  = window.GATE_CONFIG || {};
  var AR = C.art || {}, M = C.motion || {}, SD = C.shadow || {}, SH = C.shading || {}, AF = C.after || {};
  var CL = C.left || {}, CR = C.right || {}, CS = C.seal || {}, CG = C.gate || {};
  CL.src = CL.src || CG.src; CR.src = CR.src || CG.src;          // both doors use the single gate image

  // SITE: share the gate state with the rest of the website (hero intro waits for it) and always start at the top
  var Wd = (window.Wedding = window.Wedding || {});
  Wd.gate = { opened: false };
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  var root = document.documentElement;
  var gate = document.getElementById("gate");
  var stage = gate.querySelector(".gate__stage");
  var seal = document.getElementById("seal");
  var sealImg = seal.querySelector(".seal__img");

  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function num(v, d) { return isNum(v) ? v : d; }
  function css(name, val) { gate.style.setProperty(name, val); }

  /* ---------- backgrounds ---------- */
  if (AR.paper)      root.style.setProperty("--paper-img", "url('" + AR.paper + "')");
  if (AR.paperColor) root.style.setProperty("--paper-color", AR.paperColor);
  if (AR.paperSize)  root.style.setProperty("--paper-size", AR.paperSize + "px");
  css("--persp", num(M.perspective, 1100) + "px");
  css("--sh-op", num(SD.opacity, .3));
  css("--sh-blur", num(SD.blur, 7) + "px");
  css("--fade", num(AF.fadeOut, .5) + "s");
  if (CS.hint === false) gate.classList.add("no-hint");
  if (C.debug || /[?&]debug/.test(location.search)) gate.classList.add("debug");

  /* ---------- artwork measuring (trim transparent margins) ---------- */
  function autoBox(im) {
    try {
      var s = Math.min(1, 400 / Math.max(im.naturalWidth, im.naturalHeight));
      var w = Math.max(1, Math.round(im.naturalWidth * s)), h = Math.max(1, Math.round(im.naturalHeight * s));
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
        if (d[(yy * w + xx) * 4 + 3] > 12) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
      }
      if (x1 < 0) return null;
      return { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h };
    } catch (e) { return null; }       // file:// blocks pixel reading → fall back to manual crop
  }

  /* Returns {nat, box} where box = visible area of the image as 0..1 fractions */
  function prepare(src, cfg) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () {
        var cr = cfg.crop || {}, t = num(cr.top, 0), r = num(cr.right, 0), b = num(cr.bottom, 0), l = num(cr.left, 0);
        var box = { x: 0, y: 0, w: 1, h: 1 };
        if (t || r || b || l) box = { x: l / 100, y: t / 100, w: 1 - (l + r) / 100, h: 1 - (t + b) / 100 };
        else if (cfg.trim !== false) {
          var ab = autoBox(im);
          if (ab) box = ab;
          else if (!prepare.warned) { prepare.warned = true; console.info("[gate] Auto-trim needs http:// (e.g. Live Server). Using full image; set `crop` in config.js to trim manually."); }
        }
        resolve({ src: src, nat: { w: im.naturalWidth, h: im.naturalHeight }, box: box });
      };
      im.onerror = function () { console.warn("[gate] could not load", src); resolve({ src: src, nat: { w: 1, h: 1 }, box: { x: 0, y: 0, w: 1, h: 1 } }); };
      im.src = src;
    });
  }
  function aspect(p) { return (p.nat.h * p.box.h) / (p.nat.w * p.box.w); }   // visible height / width

  /* place an <img> so only the visible box fills its parent */
  function fitImg(img, p, flip, extra) {
    var b = p.box;
    img.style.width  = (100 / b.w) + "%";
    img.style.height = (100 / b.h) + "%";
    img.style.left   = (-b.x / b.w * 100) + "%";
    img.style.top    = (-b.y / b.h * 100) + "%";
    var tf = (extra || "");
    if (flip) tf = tf + " scaleX(-1)";
    img.style.transform = tf.trim();
    img.style.transformOrigin = ((b.x + b.w / 2) * 100) + "% " + ((b.y + b.h / 2) * 100) + "%";
  }

  /* SPLIT-GATE mode: ONE gate image is split down the middle.
     left door = left half, right door = right half (seamless, nothing is cut at the centre).
     If the screen shape is close to the artwork shape the image is simply fitted (a tiny, invisible
     stretch, up to `tolerance`). Only beyond that is the OUTER edge / top-bottom trimmed.          */
  function halfImg(img, p, g, side, cfg, extra, W, H) {
    var hw = W / 2;                                   // nominal width of one door
    var ai = (p.nat.w / 2) / p.nat.h;                 // shape of one half of the artwork
    var r = (hw / H) / ai;                            // screen shape vs artwork shape
    var t = 1 + num(cfg.tolerance, 0.15), vx = 1, vy = 1;
    if (r < 1 / t) vx = r * t;                        // screen narrower  → trim outer edges a little
    else if (r > t) vy = t / r;                       // screen wider     → trim top/bottom a little
    var sw = hw / vx, sh = H / vy, fullW = sw * 2;    // drawn size of one half / the whole image
    var y0 = (1 - vy) * num(cfg.focusY, 0.5);
    var off = side === "left" ? (1 - vx) * sw : sw;   // where this door's window starts inside the whole image
    img.style.width = fullW + "px"; img.style.height = sh + "px";
    img.style.left = (-off) + "px"; img.style.top = (-y0 * sh) + "px";
    img.style.transform = extra || ""; img.style.transformOrigin = "50% 50%";
    img.style.clipPath = "inset(" + (y0 * sh) + "px " + Math.max(0, fullW - off - g.w) + "px " + Math.max(0, sh - y0 * sh - g.h) + "px " + off + "px)";
  }

  /* ---------- panels ---------- */
  var P = {
    left:  { el: document.getElementById("panelLeft"),  cfg: CL, side: "left"  },
    right: { el: document.getElementById("panelRight"), cfg: CR, side: "right" }
  };
  var shL = P.left.el.querySelector(".panel__shade"), shR = P.right.el.querySelector(".panel__shade");
  var cfgL = SH.left || { tone: "light", amount: .3 }, cfgR = SH.right || { tone: "dark", amount: .5 };
  shL.classList.add(cfgL.tone === "dark" ? "panel__shade--dark" : "panel__shade--light");
  shR.classList.add(cfgR.tone === "light" ? "panel__shade--light" : "panel__shade--dark");

  /* seal placement */
  var attach = CS.attach || "right";
  var sealPanel = attach === "left" ? P.left : attach === "free" ? null : P.right;
  var sealTone = attach === "left" ? cfgL : cfgR;
  if (sealPanel) sealPanel.el.appendChild(seal); else stage.appendChild(seal);
  if (attach === "left") P.left.el.style.zIndex = 3;

  var art = {};   // prepared artwork

  function boxFor(p, side) {
    var W = gate.clientWidth, H = gate.clientHeight, cfg = P[side].cfg, ar = aspect(art[side]);
    var w, h, wc = cfg.width, hc = cfg.height;
    if (isNum(wc)) { w = wc / 100 * W; h = isNum(hc) ? hc / 100 * H : w * ar; }
    else if (isNum(hc)) { h = hc / 100 * H; w = h / ar; }
    else { w = .55 * W; h = w * ar; }
    var sc = num(cfg.scale, 1); w *= sc; h *= sc;
    if (cfg.fit === "split") { /* full-height door; shape comes from the screen, not the artwork */
      w = (isNum(wc) ? wc : 50) / 100 * W * sc; h = (isNum(hc) ? hc : 100) / 100 * H * sc;
    }
    var gap = num(cfg.x, 0) / 100 * W;
    var left = side === "left" ? gap : W - w - gap;
    var top = num(cfg.y, 50) / 100 * H - h / 2;
    return { w: w, h: h, left: left, top: top };
  }

  var geo = {};
  function layout() {
    if (!art.left || !art.right || !art.seal) return;
    var W = gate.clientWidth, H = gate.clientHeight;
    ["left", "right"].forEach(function (side) {
      var g = boxFor(art[side], side), el = P[side].el, cfg = P[side].cfg;
      geo[side] = g;
      el.style.left = g.left + "px"; el.style.top = g.top + "px";
      el.style.width = g.w + "px"; el.style.height = g.h + "px";
      var hx = num(cfg.hingeX, side === "left" ? 0 : 100);
      el.style.transformOrigin = hx + "% 50%";
      var imgs = el.querySelectorAll("img");
      for (var i = 0; i < imgs.length; i++) {
        var extra = imgs[i].classList.contains("panel__shadow") ? "translate(" + num(SD.offsetX, 5) * (cfg.flip ? -1 : 1) + "px," + num(SD.offsetY, 9) + "px)" : "";
        if (cfg.fit === "split") halfImg(imgs[i], art[side], g, side, cfg, extra, W, H);
        else fitImg(imgs[i], art[side], !!cfg.flip, extra);
      }
    });
    /* seal */
    var sw = num(CS.width, 26) / 100 * W, sh = sw * aspect(art.seal);
    var cx = num(CS.x, 50) / 100 * W, cy = num(CS.y, 52.6) / 100 * H;
    seal.style.width = sw + "px"; seal.style.height = sh + "px";
    if (sealPanel) {
      var g2 = geo[attach === "left" ? "left" : "right"];
      seal.style.left = (cx - g2.left - sw / 2) + "px"; seal.style.top = (cy - g2.top - sh / 2) + "px";
    } else { seal.style.left = (cx - sw / 2) + "px"; seal.style.top = (cy - sh / 2) + "px"; }
    fitImg(sealImg, art.seal, false, "");
    sealImg.style.clipPath = "none";      /* the seal lives inside a door but must not be clipped like its artwork */
    css("--persp-y", "50%");
  }

  Promise.all([
    prepare(CL.src, CL), prepare(CR.src, CR), prepare(CS.src, CS)
  ]).then(function (r) {
    art.left = r[0]; art.right = r[1]; art.seal = r[2];
    var all = [].concat([].slice.call(P.left.el.querySelectorAll("img")), [].slice.call(P.right.el.querySelectorAll("img")), [sealImg]);
    all[0].src = all[1].src = all[2].src = r[0].src;
    all[3].src = all[4].src = all[5].src = r[1].src;
    all[6].src = r[2].src;
    layout();
    gate.classList.add("is-ready");
    Wd.gate.ready = true; emit("gate:ready");          // SITE: the (still) hero behind the doors may show now
  });
  window.addEventListener("resize", layout);

  /* ---------- easing ---------- */
  function bezier(x1, y1, x2, y2) {
    function cx(t) { return 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t; }
    function cy(t) { return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var n = 0; n < 24; n++) { t = (lo + hi) / 2; if (cx(t) < x) lo = t; else hi = t; }
      return cy(t);
    };
  }
  var e = M.easing || [.55, .05, .3, 1];
  var ease = bezier(e[0], e[1], e[2], e[3]);

  /* ---------- render ---------- */
  var progress = 0, state = "closed";
  var maxAngle = num(M.openAngle, 84), swayAmp = num(M.sway, 1.2), swayPer = num(M.swayPeriod, 5.5) * 1000;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function render(p, now) {
    var sway = 0;
    if (!reduce && swayAmp) sway = (1 - p) * swayAmp * (.5 + .5 * Math.sin(now / swayPer * 6.2832));
    var a = p * maxAngle + sway;
    P.left.el.style.transform  = "rotateY(" + a.toFixed(3) + "deg)";
    P.right.el.style.transform = "rotateY(" + (-a).toFixed(3) + "deg)";
    shL.style.opacity = (num(cfgL.amount, .3) * p).toFixed(3);
    shR.style.opacity = (num(cfgR.amount, .5) * p).toFixed(3);
    if (sealPanel) {
      var b = sealTone.tone === "dark" ? 1 - sealTone.amount * p : 1 + sealTone.amount * p * .6;
      seal.style.setProperty("--seal-b", b.toFixed(3));
    } else {
      seal.style.opacity = (1 - Math.min(1, p * 1.5)).toFixed(3);
      seal.style.transform = "scale(" + (1 - .25 * p).toFixed(3) + ") rotate(" + (p * 40).toFixed(1) + "deg)";
    }
  }

  var anim = null;
  function loop(now) {
    if (anim) {
      var t = Math.min(1, (now - anim.start) / (num(M.duration, 1.7) * 1000));
      progress = ease(t);
      if (t >= 1) { var done = anim.done; anim = null; if (done) done(); }
    }
    render(progress, now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- open / reset ---------- */
  function emit(name) { document.dispatchEvent(new CustomEvent(name)); }
  function open() {
    if (state !== "closed") return;
    state = "opening";
    gate.classList.add("is-open");
    emit("gate:open");
    anim = { start: performance.now(), done: function () {
      state = "open";
      gate.classList.add("is-gone");
      root.classList.remove("gate-lock");
      Wd.gate.opened = true;
      emit("gate:opened");
    }};
  }
  function reset() {
    anim = null; progress = 0; state = "closed";
    gate.classList.remove("is-gone", "is-open");
    Wd.gate.opened = false;
    root.classList.add("gate-lock");
    window.scrollTo(0, 0);
  }
  function seek(p) { anim = null; progress = Math.max(0, Math.min(1, p)); }

  // Tap / click ANYWHERE on the gate (doors, seal, background) opens it. The seal's own click bubbles up to the gate, so one listener covers everything.
  gate.addEventListener("click", open);
  // Keyboard: Enter or Space opens it too (while the gate is still closed)
  window.addEventListener("keydown", function (e) {
    if (state === "closed" && (e.key === "Enter" || e.key === " " || e.keyCode === 13 || e.keyCode === 32)) { e.preventDefault(); open(); }
  });
  root.classList.add("gate-lock");
  // SITE: no scrolling at all until the gate is fully open (wheel / touch / keys)
  function block(e) { if (root.classList.contains("gate-lock") && e.cancelable) e.preventDefault(); }
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("keydown", function (e) {
    if (root.classList.contains("gate-lock") && [32, 33, 34, 35, 36, 37, 38, 39, 40].indexOf(e.keyCode) > -1 && e.target === document.body) e.preventDefault();
  });
  window.Gate = { open: open, reset: reset, seek: seek };
})();
