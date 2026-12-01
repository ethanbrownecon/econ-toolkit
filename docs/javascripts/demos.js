// Interactive method demos. Each <div class="demo" data-demo="..."> on a page
// becomes a small simulation with sliders. All data are simulated in the browser.

(function () {
  "use strict";

  // Random numbers with a fixed seed, so a demo looks the same each time ------
  function rng(seed) {
    var a = seed >>> 0;
    function unif() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      unif: unif,
      norm: function () {
        var u = 1 - unif(), v = unif();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      }
    };
  }

  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }

  // Slope of y on x (simple regression)
  function slope(x, y) {
    var mx = mean(x), my = mean(y), sxy = 0, sxx = 0;
    for (var i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); }
    return { b: sxy / sxx, a: my - (sxy / sxx) * mx };
  }

  // Coefficient on x1 in a regression of y on x1 and x2 (Frisch-Waugh)
  function slope2(x1, x2, y) {
    var r = slope(x2, x1);
    var res = x1.map(function (v, i) { return v - (r.a + r.b * x2[i]); });
    var ry = slope(x2, y);
    var resy = y.map(function (v, i) { return v - (ry.a + ry.b * x2[i]); });
    return slope(res, resy).b;
  }

  function quantile(sorted, q) {
    var pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }

  // Tiny SVG helpers -------------------------------------------------------
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  function chart(container, xr, yr, opts) {
    opts = opts || {};
    var W = 560, H = 300, L = 46, R = 12, T = 12, B = 36;
    container.innerHTML = "";
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "demo-svg", role: "img", "aria-label": opts.label || "Chart" }, container);
    var sx = function (v) { return L + ((v - xr[0]) / (xr[1] - xr[0])) * (W - L - R); };
    var sy = function (v) { return H - B - ((v - yr[0]) / (yr[1] - yr[0])) * (H - T - B); };
    el("line", { x1: L, y1: H - B, x2: W - R, y2: H - B, class: "demo-axis" }, svg);
    el("line", { x1: L, y1: T, x2: L, y2: H - B, class: "demo-axis" }, svg);
    (opts.xticks || []).forEach(function (t) {
      var x = sx(t[0]);
      el("line", { x1: x, y1: H - B, x2: x, y2: H - B + 4, class: "demo-axis" }, svg);
      el("text", { x: x, y: H - B + 16, "text-anchor": "middle", class: "demo-tick" }, svg).textContent = t[1];
    });
    (opts.yticks || []).forEach(function (t) {
      var y = sy(t[0]);
      el("line", { x1: L - 4, y1: y, x2: L, y2: y, class: "demo-axis" }, svg);
      el("text", { x: L - 7, y: y + 3, "text-anchor": "end", class: "demo-tick" }, svg).textContent = t[1];
    });
    if (opts.xlabel) el("text", { x: (L + W - R) / 2, y: H - 4, "text-anchor": "middle", class: "demo-label" }, svg).textContent = opts.xlabel;
    if (opts.ylabel) el("text", { x: 12, y: (T + H - B) / 2, "text-anchor": "middle", class: "demo-label", transform: "rotate(-90 12 " + (T + H - B) / 2 + ")" }, svg).textContent = opts.ylabel;
    return {
      svg: svg, sx: sx, sy: sy,
      dot: function (x, y, cls, r) { el("circle", { cx: sx(x), cy: sy(y), r: r || 2.2, class: cls }, svg); },
      line: function (x1, y1, x2, y2, cls) { el("line", { x1: sx(x1), y1: sy(y1), x2: sx(x2), y2: sy(y2), class: cls }, svg); },
      rect: function (x1, y1, x2, y2, cls) {
        el("rect", { x: Math.min(sx(x1), sx(x2)), y: Math.min(sy(y1), sy(y2)), width: Math.abs(sx(x2) - sx(x1)), height: Math.abs(sy(y2) - sy(y1)), class: cls }, svg);
      },
      text: function (x, y, s, cls, anchor) { el("text", { x: sx(x), y: sy(y), class: cls || "demo-note", "text-anchor": anchor || "start" }, svg).textContent = s; }
    };
  }

  function slider(box, label, min, max, step, value, fmt) {
    var wrap = document.createElement("label");
    wrap.className = "demo-slider";
    var name = document.createElement("span");
    var out = document.createElement("output");
    var input = document.createElement("input");
    input.type = "range"; input.min = min; input.max = max; input.step = step; input.value = value;
    function show() { name.textContent = label + ": "; out.textContent = fmt ? fmt(+input.value) : input.value; }
    input.addEventListener("input", show);
    show();
    wrap.appendChild(name); wrap.appendChild(out); wrap.appendChild(input);
    box.appendChild(wrap);
    return input;
  }

  function f(x, d) { return (x < 0 ? "−" : "") + Math.abs(x).toFixed(d === undefined ? 3 : d); }

  function frame(root, title, intro) {
    root.innerHTML = "";
    var h = document.createElement("p"); h.className = "demo-title"; h.textContent = title; root.appendChild(h);
    if (intro) { var p = document.createElement("p"); p.className = "demo-intro"; p.innerHTML = intro; root.appendChild(p); }
    var controls = document.createElement("div"); controls.className = "demo-controls"; root.appendChild(controls);
    var plot = document.createElement("div"); plot.className = "demo-plot"; root.appendChild(plot);
    var result = document.createElement("p"); result.className = "demo-result"; result.setAttribute("aria-live", "polite"); root.appendChild(result);
    return { controls: controls, plot: plot, result: result };
  }

  // 1. Omitted variable bias ---------------------------------------------------
  function ovb(root) {
    var ui = frame(root, "Try it: omitted variable bias",
      "Wages depend on education and on ability. The true effect of a year of education is <strong>0.08</strong>. Ability is not in the data. Change how strongly ability is linked to education and to wages, and compare the regression that leaves ability out with the one that includes it.");
    var rho = slider(ui.controls, "Link between ability and education", -0.8, 0.8, 0.1, 0.5, function (v) { return f(v, 1); });
    var gamma = slider(ui.controls, "Effect of ability on log wage", -0.3, 0.3, 0.05, 0.15, function (v) { return f(v, 2); });
    function draw() {
      var r = rng(7), n = 400, educ = [], abil = [], y = [];
      for (var i = 0; i < n; i++) {
        var a = r.norm();
        var e = 13 + 2.5 * (+rho.value * a + Math.sqrt(1 - rho.value * rho.value) * r.norm());
        abil.push(a); educ.push(e);
        y.push(1 + 0.08 * e + +gamma.value * a + 0.25 * r.norm());
      }
      var short = slope(educ, y), long = slope2(educ, abil, y);
      var c = chart(ui.plot, [6, 20], [0.8, 3.6], { xlabel: "Years of education", ylabel: "Log wage", label: "Scatter plot of log wage against education with two fitted lines",
        xticks: [[8, "8"], [12, "12"], [16, "16"], [20, "20"]], yticks: [[1, "1"], [2, "2"], [3, "3"]] });
      for (i = 0; i < n; i++) c.dot(educ[i], y[i], "demo-pt");
      var my = mean(y), me = mean(educ);
      c.line(6, short.a + short.b * 6, 20, short.a + short.b * 20, "demo-line-bad");
      c.line(6, my + long * (6 - me), 20, my + long * (20 - me), "demo-line-good");
      c.text(6.3, 3.45, "— Leaves out ability: " + f(short.b), "demo-key-bad");
      c.text(6.3, 3.25, "— Controls for ability: " + f(long), "demo-key-good");
      var bias = short.b - 0.08;
      ui.result.innerHTML = "Leaving out ability gives <strong>" + f(short.b) + "</strong>; controlling for it gives <strong>" + f(long) + "</strong>, close to the true 0.080. " +
        (Math.abs(bias) < 0.005 ? "Ability is unrelated to education or to wages here, so leaving it out does no harm."
          : "The bias is " + f(bias) + ": " + (bias > 0 ? "upward" : "downward") + ", because ability is " + (rho.value * gamma.value > 0 ? "linked the same way to education and to wages." : "linked in opposite ways to education and to wages.") + " Bias needs both links: set either slider to zero and it disappears.");
    }
    rho.addEventListener("input", draw); gamma.addEventListener("input", draw); draw();
  }

  // 2. Weak instruments ---------------------------------------------------------
  function weakiv(root) {
    var ui = frame(root, "Try it: weak instruments",
      "Simulate 300 studies. In each, education is affected by unobserved ability, so OLS is biased upward, and an instrument shifts education by an amount you choose. The true effect is <strong>0.10</strong>. Watch what happens to the IV estimates as the instrument gets weaker.");
    var pi = slider(ui.controls, "Instrument strength (first stage)", 0.02, 0.6, 0.02, 0.3, function (v) { return f(v, 2); });
    function draw() {
      var r = rng(11), S = 300, n = 300, ols = [], iv = [], Fs = [];
      for (var s = 0; s < S; s++) {
        var z = [], x = [], y = [];
        for (var i = 0; i < n; i++) {
          var zi = r.norm(), u = r.norm();
          var xi = +pi.value * zi + u + 0.5 * r.norm();
          z.push(zi); x.push(xi); y.push(0.1 * xi + 0.6 * u + r.norm());
        }
        ols.push(slope(x, y).b);
        var fs = slope(z, x), rf = slope(z, y);
        iv.push(rf.b / fs.b);
        var resid = x.map(function (v, k) { return v - (fs.a + fs.b * z[k]); });
        var mz = mean(z);
        var sz = z.reduce(function (s2, v) { return s2 + (v - mz) * (v - mz); }, 0);
        var se2 = resid.reduce(function (s2, v) { return s2 + v * v; }, 0) / (n - 2) / sz;
        Fs.push(fs.b * fs.b / se2);
      }
      var lo = -0.6, hi = 0.8, bins = 28, w = (hi - lo) / bins;
      function hist(a) {
        var h = new Array(bins).fill(0);
        a.forEach(function (v) { var b = Math.floor((v - lo) / w); if (b >= 0 && b < bins) h[b]++; });
        return h;
      }
      var hO = hist(ols), hI = hist(iv), top = Math.max.apply(null, hO.concat(hI));
      var c = chart(ui.plot, [lo, hi], [0, top * 1.1], { xlabel: "Estimated effect of education", ylabel: "Number of studies", label: "Histograms of OLS and IV estimates across simulated studies",
        xticks: [[-0.4, "−0.4"], [-0.2, "−0.2"], [0, "0"], [0.1, "0.1"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"]] });
      for (var b = 0; b < bins; b++) {
        if (hI[b]) c.rect(lo + b * w + w * 0.08, 0, lo + (b + 1) * w - w * 0.08, hI[b], "demo-bar-good");
        if (hO[b]) c.rect(lo + b * w + w * 0.3, 0, lo + (b + 1) * w - w * 0.3, hO[b], "demo-bar-bad");
      }
      c.line(0.1, 0, 0.1, top * 1.08, "demo-true");
      c.text(0.11, top * 1.0, "true effect", "demo-note");
      var sI = iv.slice().sort(function (a1, a2) { return a1 - a2; });
      var out = iv.filter(function (v) { return v < lo || v > hi; }).length;
      var medF = Fs.slice().sort(function (a1, a2) { return a1 - a2; })[Math.floor(S / 2)];
      ui.result.innerHTML = "Typical first-stage F: <strong>" + medF.toFixed(1) + "</strong>" + (medF < 10 ? " (weak, below 10)" : " (strong, above 10)") +
        ". OLS (orange) centers near <strong>" + f(mean(ols), 2) + "</strong>, biased. IV (teal) has median <strong>" + f(quantile(sI, 0.5), 2) +
        "</strong>, and half the IV estimates fall between " + f(quantile(sI, 0.25), 2) + " and " + f(quantile(sI, 0.75), 2) + "." +
        (out ? " " + out + " IV estimates fall off the chart." : "") +
        (medF < 10 ? " With a weak instrument, IV is noisy and pulled toward the biased OLS answer." : " With a strong instrument, IV centers on the truth, at the cost of more spread than OLS.");
    }
    pi.addEventListener("input", draw); draw();
  }

  // 3. Regression discontinuity bandwidth --------------------------------------
  function rdbw(root) {
    var ui = frame(root, "Try it: choosing a bandwidth",
      "Treatment starts at a score of 0, and the true jump in the outcome is <strong>2.0</strong>. The outcome curves with the score. A regression discontinuity fits a line on each side using only points within the bandwidth. Change the bandwidth and watch the estimate.");
    var h = slider(ui.controls, "Bandwidth", 0.1, 1, 0.05, 0.4, function (v) { return f(v, 2); });
    var r = rng(3), xs = [], ys = [];
    for (var i = 0; i < 500; i++) {
      var x = r.unif() * 2 - 1;
      xs.push(x); ys.push(3 * x + 4 * x * x + (x >= 0 ? 2 : 0) + 0.8 * r.norm());
    }
    function draw() {
      var bw = +h.value, L = { x: [], y: [] }, R = { x: [], y: [] };
      xs.forEach(function (x, k) {
        if (Math.abs(x) <= bw) { (x < 0 ? L : R).x.push(x); (x < 0 ? L : R).y.push(ys[k]); }
      });
      var c = chart(ui.plot, [-1, 1], [-4, 12], { xlabel: "Score (cutoff at 0)", ylabel: "Outcome", label: "Scatter plot with local linear fits on each side of the cutoff",
        xticks: [[-1, "−1"], [-0.5, "−0.5"], [0, "0"], [0.5, "0.5"], [1, "1"]], yticks: [[0, "0"], [5, "5"], [10, "10"]] });
      c.rect(-bw, -4, bw, 12, "demo-band");
      xs.forEach(function (x, k) { c.dot(x, ys[k], Math.abs(x) <= bw ? "demo-pt-in" : "demo-pt"); });
      c.line(0, -4, 0, 12, "demo-true");
      var msg;
      if (L.x.length > 5 && R.x.length > 5) {
        var fl = slope(L.x, L.y), fr = slope(R.x, R.y);
        c.line(-bw, fl.a - fl.b * bw, 0, fl.a, "demo-line-good");
        c.line(0, fr.a, bw, fr.a + fr.b * bw, "demo-line-good");
        var est = fr.a - fl.a;
        msg = "Estimated jump: <strong>" + f(est, 2) + "</strong> (truth 2.00), using " + (L.x.length + R.x.length) + " of 500 points. ";
        msg += bw > 0.6 ? "A wide bandwidth uses many points, but straight lines miss the curve, so the estimate is biased."
          : bw < 0.2 ? "A narrow bandwidth avoids bias from the curve, but with few points the estimate is noisy."
          : "A middle bandwidth balances bias and noise. Packages such as rdrobust choose it for you.";
      } else {
        msg = "Too few points in the bandwidth to fit a line.";
      }
      ui.result.innerHTML = msg;
    }
    h.addEventListener("input", draw); draw();
  }

  // 4. Parallel trends -----------------------------------------------------------
  function trends(root) {
    var ui = frame(root, "Try it: when parallel trends fails",
      "A policy starts in period 5 for the treated group. Its true effect is <strong>+2</strong>. Difference-in-differences assumes both groups would have followed the same trend without the policy. Give the treated group a different trend and watch the estimate go wrong.");
    var gap = slider(ui.controls, "Extra trend for the treated group, per period", -0.5, 0.5, 0.05, 0, function (v) { return f(v, 2); });
    var eff = slider(ui.controls, "True effect of the policy", -3, 3, 0.5, 2, function (v) { return f(v, 1); });
    function draw() {
      var g = +gap.value, e = +eff.value, T = [], C = [], CF = [];
      for (var t = 1; t <= 8; t++) {
        C.push(10 + 0.5 * t);
        CF.push(12 + (0.5 + g) * t);
        T.push(12 + (0.5 + g) * t + (t >= 5 ? e : 0));
      }
      var pre = function (a) { return mean(a.slice(0, 4)); }, post = function (a) { return mean(a.slice(4)); };
      var did = (post(T) - pre(T)) - (post(C) - pre(C));
      var all = T.concat(C, CF), lo = Math.floor(Math.min.apply(null, all)) - 1, hi = Math.ceil(Math.max.apply(null, all)) + 1;
      var c = chart(ui.plot, [0.5, 8.5], [lo, hi], { xlabel: "Period (policy starts in period 5)", ylabel: "Outcome", label: "Line chart of treated and control groups over eight periods",
        xticks: [1, 2, 3, 4, 5, 6, 7, 8].map(function (t) { return [t, String(t)]; }), yticks: [[lo + 1, String(lo + 1)], [hi - 1, String(hi - 1)]] });
      c.line(4.5, lo, 4.5, hi, "demo-true");
      for (var k = 0; k < 7; k++) {
        c.line(k + 1, C[k], k + 2, C[k + 1], "demo-line-ctrl");
        c.line(k + 1, T[k], k + 2, T[k + 1], "demo-line-good");
        if (k >= 3) c.line(k + 1, CF[k], k + 2, CF[k + 1], "demo-line-cf");
      }
      for (k = 0; k < 8; k++) { c.dot(k + 1, C[k], "demo-pt-ctrl", 3); c.dot(k + 1, T[k], "demo-pt-in", 3); }
      c.text(4.6, lo + 0.4, "— Treated   — Control   - - Treated without the policy", "demo-note");
      ui.result.innerHTML = "DiD estimate: <strong>" + f(did, 2) + "</strong>, true effect " + f(e, 2) + ". " +
        (Math.abs(g) < 0.01 ? "With parallel trends, DiD recovers the truth exactly."
          : "The bias is " + f(did - e, 2) + ": DiD mistakes the treated group's different trend for an effect of the policy. An event study would show this as non-zero effects before period 5.");
    }
    gap.addEventListener("input", draw); eff.addEventListener("input", draw); draw();
  }

  var DEMOS = { ovb: ovb, weakiv: weakiv, rdbw: rdbw, trends: trends };

  function init() {
    document.querySelectorAll(".demo[data-demo]").forEach(function (root) {
      if (root.dataset.ready) return;
      root.dataset.ready = "1";
      var fn = DEMOS[root.dataset.demo];
      if (fn) fn(root);
    });
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
