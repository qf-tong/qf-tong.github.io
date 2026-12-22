// The bouba/kiki glyph beside the name.
// One closed shape with 2N points: alternating outer/inner radii.
// t = 0 -> "kiki" (sharp star, straight edges); t = 1 -> "bouba" (soft, rounded blob).
(function () {
  var btn = document.querySelector(".glyph");
  if (!btn) return;
  var path = btn.querySelector("path");
  var N = 9;                      // number of spikes / lobes
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shape(t) {
    var pts = [];
    for (var i = 0; i < 2 * N; i++) {
      var a = (i * Math.PI) / N - Math.PI / 2;
      var outer = i % 2 === 0;
      var kiki = outer ? 1.0 : 0.42;
      var bouba = outer ? 0.92 : 0.80;
      var r = kiki + (bouba - kiki) * t;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    // Catmull-Rom to cubic Bezier; the smoothing grows with t, so t = 0 gives straight lines.
    var n = pts.length, k = t / 6, d = "M" + f(pts[0]);
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      var c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
      var c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
      d += "C" + f(c1) + " " + f(c2) + " " + f(p2);
    }
    return d + "Z";
  }
  function f(p) { return p[0].toFixed(3) + "," + p[1].toFixed(3); }

  var t = 0, target = 0, raf = null;
  function draw() { path.setAttribute("d", shape(t)); }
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
  btn.addEventListener("mouseenter", function () { go(1); });
  btn.addEventListener("mouseleave", function () { go(0); });
  btn.addEventListener("click", function () { go(target > 0.5 ? 0 : 1); });
})();
