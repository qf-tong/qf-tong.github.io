// The bouba/kiki figure: the two shapes from the classic illustration by Andrew Dunn (2004),
// vectorised by Bendž and Qef, Wikimedia Commons, CC BY-SA 3.0:
// https://commons.wikimedia.org/wiki/File:Booba-Kiki.svg
// Both outlines are sampled at the same number of points and matched up, so the figure can
// morph between them: t = 0 -> kiki (spiky), t = 1 -> bouba (rounded).
// It starts beside the name; as you scroll it rolls down to the small figure in Fig. 1,
// morphing from kiki into bouba on the way, then bounces just above the head like a soft ball.
// Hover or tap flips it to the other shape.
(function () {
  var btn = document.querySelector(".glyph");
  if (!btn) return;
  var path = btn.querySelector("path");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var KIKI = "M248.599,576.716c-31.647,15.417-46.259,22.331-85.027,39.894c19.285-21.204,39.446-43.555,58.428-65.636l-77.705-42.509l83.506,13.93l-18.271-59.74l42.984,38.913l54.95-77.342l-18.171,104.264l55.664-3.277l-50.614,31.103L327,600.815l-51.578-12.708l-21.547,46.54L248.599,576.716z";
  var BOUBA = "M509,626.239c-1.375-0.981-3.063-2.48-3.752-3.33c-2.943-3.635-7.394-14.498-11.283-27.547c-2.296-7.699-4.718-14.574-5.381-15.275c-0.965-1.02-3.003,0.369-10.146,6.914c-9.688,8.875-18.525,15.075-24.127,16.924c-1.949,0.644-5.851,0.948-8.668,0.678c-4.685-0.45-5.536-0.952-9.923-5.85C428.89,591.126,425,582.908,425,576.104c0-11.9,4.828-16.15,29.353-25.832c15.08-5.954,18.125-9.107,11.049-11.442c-2.004-0.661-13.851-1.535-26.75-1.972c-24.274-0.823-29.65-1.723-35.595-5.955c-4.073-2.9-6.057-6.947-6.057-12.356c0-12.213,11.053-14.281,46.399-8.68c20.776,3.292,30.184,3.751,33.104,1.616c1.782-1.303,1.794-1.519,0.216-3.928c-0.919-1.402-8.46-7.832-16.758-14.289c-16.246-12.642-21.637-18.038-25.036-25.06c-4.392-9.072-0.61-17.939,10.144-23.786c4.396-2.39,6.941-3.022,13.566-3.37c7.502-0.394,8.573-0.199,13.401,2.428c6.916,3.764,10.25,7.874,17.464,21.527c3.3,6.246,6.45,11.356,7,11.356s3.855-5.802,7.345-12.893c7.295-14.822,13.165-21.725,20.052-23.58c5.377-1.448,10.354-0.455,13.269,2.647c3.343,3.557,3.734,15.401,0.938,28.325c-7.068,32.67-7.41,39.056-2.229,41.629c3.945,1.959,7.815-0.274,17.04-9.833c9.763-10.118,16.987-14.466,22.277-13.408c5.412,1.083,11.526,5.397,16.118,11.376c6.312,8.217,8.689,13.375,8.689,18.851c0,4.14-0.452,5.125-3.822,8.331c-4.412,4.198-10.726,6.495-23.675,8.613c-18.739,3.065-21.638,3.73-23.768,5.455c-2.037,1.649-2.086,1.967-0.712,4.588c0.812,1.549,7.156,8.732,14.099,15.961c16.806,17.502,20.641,24.129,17.489,30.222c-1.57,3.036-5.843,5.216-10.226,5.216c-3.461,0-10.666-2.642-22.386-8.208c-18.58-8.825-20.133-8.345-11.999,3.71c10.685,15.834,12.265,22.434,6.702,27.996c-4.164,4.163-8.765,5.533-20.703,6.162C512.954,627.947,511.117,627.751,509,626.239z";
  var M = 240;                    // points per outline

  // Points along an outline at equal arc length, centred and scaled to fit [-1, 1].
  function sample(d) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg"), el = document.createElementNS(ns, "path");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    el.setAttribute("d", d); svg.appendChild(el); document.body.appendChild(svg);
    var len = el.getTotalLength(), pts = [], i;
    for (i = 0; i < M; i++) { var q = el.getPointAtLength((len * i) / M); pts.push([q.x, q.y]); }
    document.body.removeChild(svg);
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = 2 / Math.max(x1 - x0, y1 - y0);
    return pts.map(function (p) { return [(p[0] - cx) * k, (p[1] - cy) * k]; });
  }
  function area(pts) {
    for (var a = 0, i = 0; i < M; i++) { var p = pts[i], q = pts[(i + 1) % M]; a += p[0] * q[1] - q[0] * p[1]; }
    return a;
  }

  var KP = sample(KIKI), BP = sample(BOUBA);
  if (area(KP) * area(BP) < 0) BP.reverse();                     // same winding direction
  // Rotate the bouba point list so each kiki point is paired with the nearest-fitting one.
  var best = 0, bestErr = Infinity;
  for (var o = 0; o < M; o++) {
    for (var err = 0, i = 0; i < M; i++) {
      var dx = KP[i][0] - BP[(i + o) % M][0], dy = KP[i][1] - BP[(i + o) % M][1];
      err += dx * dx + dy * dy;
    }
    if (err < bestErr) { bestErr = err; best = o; }
  }
  BP = BP.slice(best).concat(BP.slice(0, best));

  function shape(t) {
    var d = "";
    for (var i = 0; i < M; i++) {
      var x = KP[i][0] + (BP[i][0] - KP[i][0]) * t, y = KP[i][1] + (BP[i][1] - KP[i][1]) * t;
      d += (i ? "L" : "M") + x.toFixed(3) + "," + y.toFixed(3);
    }
    return d + "Z";
  }

  // ---- hover / tap morph ----
  var t = 0, target = 0, raf = null, flightT = 0;
  // flightT is the shape the scroll asks for (0 by the name, 1 on landing); hover flips it.
  function draw() { path.setAttribute("d", shape(flightT + (1 - 2 * flightT) * t)); }
  function step() {
    t += (target - t) * 0.14;
    if (Math.abs(target - t) < 0.002) { t = target; raf = null; draw(); return; }
    draw();
    raf = requestAnimationFrame(step);
  }
  function go(v) {
    target = v;
    if (reduce) { t = v; draw(); return; }
    if (!raf) raf = requestAnimationFrame(step);
  }

  draw();
  // A mouse hovers; a finger taps. On touch screens a tap also fires mouseenter, which would
  // undo the click straight away, so hover listens to real mice only.
  btn.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") go(1); });
  btn.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") go(0); });
  btn.addEventListener("click", function () { go(target > 0.5 ? 0 : 1); restartAuto(); });

  // Where nothing can hover (phones, tablets), the figure morphs on its own, in place.
  var noHover = window.matchMedia("(hover: none)");
  var auto = null;
  function restartAuto() {
    clearInterval(auto); auto = null;
    if (noHover.matches && !reduce && !document.hidden) {
      auto = setInterval(function () { go(target > 0.5 ? 0 : 1); }, 2200);
    }
  }
  restartAuto();
  document.addEventListener("visibilitychange", restartAuto);
  if (noHover.addEventListener) noHover.addEventListener("change", restartAuto);

  // ---- scroll flight: from the name to the figure in the Tromsø photo ----
  var cover = btn.closest(".cover");
  var img = cover && cover.querySelector(".plate--wide img");
  if (!cover || !img) return;

  var HEAD = { x: 0.4765, y: 0.703 };   // top of the head, as a fraction of the photo

  // Leave an empty slot where the figure was, so the heading keeps its shape.
  var slot = document.createElement("span");
  slot.className = "glyph-slot";
  slot.setAttribute("aria-hidden", "true");
  btn.parentNode.insertBefore(slot, btn);
  cover.appendChild(btn);
  btn.classList.add("is-flying");

  var A, B, C, s0, s1, dist, queued = false;

  function measure() {
    var c = cover.getBoundingClientRect();
    var s = slot.getBoundingClientRect();
    var i = img.getBoundingClientRect();
    s0 = s.width;
    s1 = Math.max(14, i.width * 0.019);
    A = { x: s.left - c.left + s.width / 2, y: s.top - c.top + s.height / 2 };
    B = { x: i.left - c.left + i.width * HEAD.x,                 // just above the head
          y: i.top - c.top + i.height * HEAD.y - s1 / 2 - i.width * 0.014 };
    // Swing out to the right of both ends, so the path is an arc rather than a straight drop.
    C = { x: Math.max(A.x, B.x) + i.width * 0.14, y: (A.y + B.y) / 2 };
    btn.style.width = btn.style.height = s0 + "px";
    // Land when the head is a little above the middle of the screen (and never in under 260px).
    var headY = i.top + window.scrollY + i.height * HEAD.y;
    dist = Math.max(260, headY - window.innerHeight * 0.55);
    update();
  }

  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  // Where the scroll puts the figure (centre x, y; scale k; rotation), before any bouncing.
  var pos = { x: 0, y: 0, k: 1, rot: 0, landed: false };

  function update() {
    queued = false;
    var p = reduce ? 1 : Math.min(1, Math.max(0, window.scrollY / dist));
    var e = ease(p), u = 1 - e;
    pos.x = u * u * A.x + 2 * u * e * C.x + e * e * B.x;
    pos.y = u * u * A.y + 2 * u * e * C.y + e * e * B.y;
    pos.k = 1 + (s1 / s0 - 1) * e;
    pos.rot = reduce ? 0 : 360 * e;                            // one full roll on the way down, upright on landing
    flightT = reduce ? 1 : e;                                 // kiki by the name, bouba on landing
    pos.landed = p === 1;
    if (pos.landed) { startBounce(); if (bounceRaf) return; }   // the hop loop draws it
    else stopBounce();
    render(0, 1, 1);
  }

  // dy: lift above the resting point (px); sx, sy: squash in screen axes.
  function render(dy, sx, sy) {
    var size = s0 * pos.k;
    var y = pos.y - dy + (1 - sy) * size / 2;                 // squash about the bottom, not the centre
    btn.style.transform =
      "translate3d(" + (pos.x - s0 / 2).toFixed(1) + "px," + (y - s0 / 2).toFixed(1) + "px,0)" +
      " scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")" +
      " rotate(" + pos.rot.toFixed(1) + "deg) scale(" + pos.k.toFixed(4) + ")";
    draw();
  }

  // ---- once landed: bounce on the head, like a ball ----
  var PERIOD = 950, AIR = 0.82;      // ms per hop; share of it spent in the air
  var bounceRaf = null, t0 = 0, onScreen = true;

  function hop(now) {
    var ph = ((now - t0) % PERIOD) / PERIOD, size = s0 * pos.k;
    if (ph < AIR) {                                            // in the air: a parabola
      var a = ph / AIR, h = 4 * a * (1 - a);
      var fast = Math.abs(1 - 2 * a);                          // stretch a little when moving fast
      render(h * size * 1.9, 1 - 0.06 * fast, 1 + 0.08 * fast);
    } else {                                                   // at the bottom: squash like a soft ball
      var c = Math.sin(Math.PI * (ph - AIR) / (1 - AIR));
      render(0, 1 + 0.22 * c, 1 - 0.26 * c);
    }
    bounceRaf = requestAnimationFrame(hop);
  }
  function startBounce() {
    if (reduce || bounceRaf || !onScreen || document.hidden) return;
    t0 = performance.now();
    bounceRaf = requestAnimationFrame(hop);
  }
  function stopBounce() {
    if (bounceRaf) cancelAnimationFrame(bounceRaf);
    bounceRaf = null;
  }

  // Only bounce while the photo is on screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (!onScreen) stopBounce(); else if (pos.landed) startBounce();
    }).observe(img);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopBounce(); else if (pos.landed) startBounce();
  });

  window.addEventListener("scroll", function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", measure);
  if (!img.complete) img.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();
