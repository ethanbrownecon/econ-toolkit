// Regression output explainer for docs/reference/explain.md.
// Reads the text output of common regression commands in Stata, R and Python,
// finds the coefficient table and model details, and explains each number.
// It works by recognizing the standard output layouts. No AI, and nothing
// leaves the browser.

(function () {
  "use strict";

  var NUM = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
  var PVAL = /^<[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
  var STARS = /^(\*{1,3}|\.)$/;
  var INTERCEPT = /^(_cons|\(Intercept\)|Intercept|const)$/;

  function num(s) {
    if (PVAL.test(s)) return parseFloat(s.slice(1));
    return parseFloat(s);
  }

  function firstMatch(text, patterns) {
    for (var i = 0; i < patterns.length; i++) {
      var m = text.match(patterns[i]);
      if (m) return m[1];
    }
    return null;
  }

  function parse(text) {
    text = text.replace(/\r/g, "").replace(/<\s+(?=\d)/g, "<");
    var lines = text.split("\n");
    var out = { coefs: [] };

    // Which software printed this?
    if (/Number of obs|P>\|[tz]\|\s+\[95% conf/.test(text) && /-{5,}\+-{5,}/.test(text)) out.software = "Stata";
    else if (/^Estimation:|Inference:/m.test(text) || /\|\s*Coefficient\s*\|/.test(text)) out.software = "Python (pyfixest)";
    else if (/Dep\. Variable:/.test(text)) out.software = "Python (statsmodels)";
    else if (/Signif\. codes|^Call:|Dep\. Var\.:|Standard-errors:/m.test(text)) out.software = "R";
    else out.software = "Unknown";

    out.binary = /Logistic regression|Logit|Probit|probit|binomial|Pseudo R/.test(text);
    out.model = /Probit|probit/.test(text) ? "Probit" : out.binary ? "Logit" : "Linear regression (OLS)";

    // Outcome (dependent variable)
    out.depvar = firstMatch(text, [
      /Dep\. Variable:\s+(\S+)/,
      /Dep\. [Vv]ar\.:\s*([^,\s]+)/,
      /formula = (\S+)\s*~/,
      /^\s*(\S+)\s*\|\s*(?:Coefficient|Coef\.)/m
    ]);

    // Number of observations
    var n = firstMatch(text, [
      /Number of obs\s*=\s*([\d,]+)/,
      /No\. Observations:\s*([\d,]+)/,
      /Observations:\s*([\d,]+)/
    ]);
    out.n = n ? parseInt(n.replace(/,/g, ""), 10) : null;

    // R squared (not adjusted, within or pseudo)
    var r2 = firstMatch(text, [
      /[^.\w]R-squared\s*=\s*([\d.]+)/,
      /Multiple R-squared:\s*([\d.]+)/,
      /^\s*Dep\. Variable:.*?\bR-squared:\s*([\d.]+)/m,
      /(?<!Adj\.\s)(?<!Within\s)(?<![\w.])R2:\s*([\d.]+)/
    ]);
    out.r2 = r2 ? parseFloat(r2) : null;
    var ar2 = firstMatch(text, [/Adj R-squared\s*=\s*([\d.]+)/, /Adjusted R-squared:\s*([\d.]+)/, /Adj\. R-squared:\s*([\d.]+)/, /Adj\. R2:\s*([\d.]+)/]);
    out.adjR2 = ar2 ? parseFloat(ar2) : null;
    var pr2 = firstMatch(text, [/Pseudo R2\s*=\s*([\d.]+)/, /Pseudo R-squ\.:\s*([\d.]+)/]);
    out.pseudoR2 = pr2 ? parseFloat(pr2) : null;
    var wr2 = firstMatch(text, [/Within R-sq\.\s*=\s*([\d.]+)/, /Within R2:\s*([\d.]+)/, /R2 Within:\s*([\d.]+)/]);
    out.withinR2 = wr2 ? parseFloat(wr2) : null;

    // Standard errors
    var cl = firstMatch(text, [
      /adjusted for [\d,]+ clusters in (\S+?)\)/,
      /Standard-errors: Clustered \(([^)]+)\)/,
      /CRV[13]\b.*?(?:\n|$)/
    ]);
    if (/adjusted for [\d,]+ clusters in|Clustered \(|Inference:\s+CRV|Covariance Type:\s+cluster/.test(text)) {
      out.se = "clustered" + (cl && !/CRV/.test(cl) ? " by " + cl : "");
    } else if (/Robust|Heteroskedasticity-robust|HC[0-3]|Inference:\s+hetero|robust to heteroskedasticity/.test(text)) {
      out.se = "robust";
    } else {
      out.se = "classical";
    }

    // Fixed effects
    out.fe = firstMatch(text, [
      /Fixed-effects:\s*([^\n]+)/,
      /Fixed effects:\s*([^\n]+)/,
      /absorb\(([^)]+)\)/
    ]);
    if (!out.fe && /Absorbing \d+ HDFE/.test(text)) out.fe = "absorbed";
    if (out.fe) out.fe = out.fe.replace(/:\s*\d+/g, "").trim();

    // Coefficient rows
    var label = "";
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/Absorbed degrees of freedom|^\s*Residuals:|Iteration \d/.test(line)) {
        if (/Absorbed/.test(line)) break;
        continue;
      }
      var name, rest;
      var pipe = line.match(/^\s*\|?\s*([^|]*?)\s*\|(.*)$/);
      if (pipe) {
        name = pipe[1];
        rest = pipe[2].replace(/\|/g, " ");
        var restTokens = rest.trim().split(/\s+/).filter(Boolean);
        if (!restTokens.length && name) { label = name; continue; }
      } else {
        var t = line.trim().split(/\s+/);
        var k = 0;
        while (k < t.length && !(NUM.test(t[k]) || PVAL.test(t[k]))) k++;
        name = t.slice(0, k).join(" ");
        rest = t.slice(k).join(" ");
        if (/:/.test(name)) continue;
      }
      var tokens = rest.trim().split(/\s+/).filter(function (x) { return x && !STARS.test(x); });
      if (tokens.length < 3 || !tokens.every(function (x) { return NUM.test(x) || PVAL.test(x); })) continue;
      if (!name && !label) continue;
      if (/^[\d\s]+$/.test(name) && label) name = label + " (" + name.trim() + ")";
      else if (!name) continue;
      var v = tokens.map(num);
      out.coefs.push({
        name: name.trim(),
        est: v[0], se: v[1], stat: v[2],
        p: v.length > 3 ? v[3] : null,
        lo: v.length > 5 ? v[4] : null,
        hi: v.length > 5 ? v[5] : null,
        pText: tokens[3] || null
      });
    }

    // R's lm prints degrees of freedom instead of N
    if (!out.n) {
      var df = text.match(/on (\d+) degrees of freedom/);
      if (df && /Residual standard error/.test(text)) out.n = parseInt(df[1], 10) + out.coefs.length;
      var nd = text.match(/Null deviance:\s*[\d.]+\s+on (\d+)/);
      if (nd) out.n = parseInt(nd[1], 10) + 1;
    }
    return out;
  }

  // Plain-English explanations -------------------------------------------
  function fmt(x, digits) {
    if (x === null || x === undefined || isNaN(x)) return "—";
    var a = Math.abs(x);
    var d = digits !== undefined ? digits : a >= 100 ? 1 : a >= 1 ? 3 : 4;
    return x.toFixed(d).replace(/^-/, "−");
  }

  function looksLog(name) {
    return !!name && /^(l|log|ln)[_A-Za-z]/.test(name) && !/^(labor|land|loan|level|life|lab)/i.test(name);
  }

  function significance(c) {
    if (c.p === null) {
      var t = Math.abs(c.stat);
      return t > 2.58 ? "very unlikely to be zero (|t| above 2.58)" : t > 1.96 ? "statistically significant at 5% (|t| above 1.96)" : "not statistically different from zero at 5% (|t| below 1.96)";
    }
    var p = c.pText && c.pText.charAt(0) === "<" ? "below " + c.pText.slice(1) : fmt(c.p, c.p < 0.001 ? 4 : 3);
    if (c.p < 0.01) return "statistically significant at 1% (p = " + p + ")";
    if (c.p < 0.05) return "statistically significant at 5% (p = " + p + ")";
    if (c.p < 0.1) return "only weakly significant, at 10% (p = " + p + ")";
    return "not statistically different from zero (p = " + p + ")";
  }

  function describe(c, m) {
    var y = m.depvar || "the outcome";
    var x = c.name;
    if (INTERCEPT.test(x)) {
      return m.binary
        ? "The intercept, on the log-odds scale. It is rarely interpreted on its own."
        : "The predicted " + y + " when every variable in the model equals zero. Often not meaningful on its own (for example, zero years of education), so it is rarely interpreted.";
    }
    var interaction = /#|:| x |×/.test(x);
    var sentence;
    if (m.binary) {
      var odds = Math.exp(c.est);
      sentence = "A one-unit increase in " + x + " changes the log-odds that " + y + " = 1 by " + fmt(c.est) +
        ", which multiplies the odds by " + fmt(odds, 2) + ". The sign tells you the direction: " +
        (c.est > 0 ? "higher" : "lower") + " chance of " + y + " = 1. For a size in percentage points, use average marginal effects (<code>margins, dydx(*)</code>, <code>avg_slopes()</code> or <code>get_margeff()</code>).";
    } else if (interaction) {
      sentence = "An interaction: how much the effect of one variable changes when the other increases by one (or switches from 0 to 1). In a difference-in-differences regression, this is the treatment effect.";
      sentence += " Here it is " + fmt(c.est) + " in units of " + y + ".";
    } else {
      sentence = "Holding the other variables constant, a one-unit increase in " + x + " goes with a " + fmt(c.est) + " change in " + y + ".";
      if (/^\d+\./.test(x)) sentence = "The difference in " + y + " between " + x.replace(/^\d+\./, "") + " = " + x.match(/^(\d+)/)[1] + " and the base group: " + fmt(c.est) + ", holding the other variables constant.";
      if (looksLog(y)) {
        var pct = c.est * 100;
        sentence += " The outcome's name suggests it is a log, so that is about " + fmt(pct, 1) + "%";
        if (Math.abs(c.est) > 0.1) sentence += " (exactly " + fmt((Math.exp(c.est) - 1) * 100, 1) + "%, using e<sup>b</sup> − 1)";
        sentence += ".";
      }
    }
    var ci;
    if (c.lo !== null) ci = " The 95% confidence interval runs from " + fmt(c.lo) + " to " + fmt(c.hi) + ".";
    else ci = " A rough 95% confidence interval is " + fmt(c.est - 1.96 * c.se) + " to " + fmt(c.est + 1.96 * c.se) + " (estimate ± 1.96 standard errors).";
    return sentence + " It is " + significance(c) + "." + ci;
  }

  function overview(m) {
    var items = [];
    items.push("<strong>Model:</strong> " + m.model + (m.software !== "Unknown" ? ", from " + m.software : "") + ".");
    if (m.depvar) items.push("<strong>Outcome:</strong> <code>" + esc(m.depvar) + "</code>" + (m.binary ? ", a 0/1 variable. Coefficients are in log-odds (logit) or z-scores (probit), not probabilities." : "") + (looksLog(m.depvar) && !m.binary ? ". The name suggests a log, so coefficients read as approximate percent changes." : ""));
    if (m.n) items.push("<strong>Observations:</strong> " + m.n.toLocaleString("en-US") + " rows used in the regression. Rows with any missing variable are dropped, so check this against your data.");
    if (m.r2 !== null) items.push("<strong>R² = " + fmt(m.r2, 3) + ":</strong> the model explains " + fmt(m.r2 * 100, 1) + "% of the variation in the outcome. A low R² does not mean the coefficients are wrong; it only means much of the outcome depends on other things." + (m.withinR2 !== null ? " The <strong>within R²</strong> (" + fmt(m.withinR2, 3) + ") counts only variation inside each fixed-effect group." : ""));
    if (m.r2 === null && m.adjR2 !== null) items.push("<strong>Adjusted R\u00b2 = " + fmt(m.adjR2, 3) + ":</strong> the share of the outcome's variation the model explains, adjusted down for the number of variables." + (m.withinR2 !== null ? " The <strong>within R\u00b2</strong> (" + fmt(m.withinR2, 3) + ") counts only variation inside each fixed-effect group." : ""));
    if (m.pseudoR2 !== null) items.push("<strong>Pseudo R² = " + fmt(m.pseudoR2, 3) + ":</strong> a rough fit measure for logit and probit. It is not a share of variance, and values of 0.2 to 0.4 already count as a good fit.");
    if (m.fe) items.push("<strong>Fixed effects:</strong> " + esc(m.fe) + ". Each group gets its own intercept, so coefficients come only from variation <em>within</em> groups. See <a href=\"../../econometrics/panel/\">fixed effects</a>.");
    var se = {
      clustered: "<strong>Standard errors:</strong> " + esc(m.se) + ". They allow observations in the same group to be related, which is usually right for panel or grouped data.",
      robust: "<strong>Standard errors:</strong> robust to heteroskedasticity. A safe default for cross-section data.",
      classical: "<strong>Standard errors:</strong> classical (they assume equal error variance). Robust or clustered standard errors are usually safer: add <code>vce(robust)</code> in Stata or <code>vcov = \"hetero\"</code> in fixest and pyfixest."
    };
    items.push(se[m.se.indexOf("clustered") === 0 ? "clustered" : m.se]);
    return items;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render(m) {
    if (!m.coefs.length) {
      return "<p><strong>No coefficient table found.</strong> Paste the full output, including the header and the table of coefficients. This tool reads <code>regress</code>, <code>logit</code>, <code>probit</code>, <code>reghdfe</code> and <code>ivregress</code> in Stata; <code>summary()</code> of <code>lm</code>, <code>glm</code> and <code>feols</code> in R; and <code>.summary()</code> in statsmodels and pyfixest.</p>";
    }
    var html = "<h3>The model</h3><ul>" + overview(m).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    html += "<h3>Each coefficient</h3><div class=\"md-typeset__table\"><table class=\"ex-table\"><thead><tr><th>Variable</th><th>Estimate</th><th>Std. error</th><th>In plain English</th></tr></thead><tbody>";
    m.coefs.forEach(function (c) {
      html += "<tr><td><code>" + esc(c.name) + "</code></td><td>" + fmt(c.est) + "</td><td>" + fmt(c.se) + "</td><td>" + describe(c, m) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += "<p class=\"ex-note\"><strong>Remember:</strong> a coefficient shows how the outcome moves with a variable, holding the others fixed. It is a causal effect only if the research design rules out other explanations. See <a href=\"../../econometrics/\">choose a method</a>.</p>";
    return html;
  }

  // Page -------------------------------------------------------------------
  function init() {
    var root = document.getElementById("ex-app");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var input = root.querySelector("[data-ex=input]");
    var output = root.querySelector("[data-ex=output]");
    root.querySelector("[data-ex=go]").addEventListener("click", function () {
      output.innerHTML = render(parse(input.value));
    });
    root.querySelectorAll("[data-ex-sample]").forEach(function (b) {
      b.addEventListener("click", function () {
        var src = document.getElementById("ex-sample-" + b.dataset.exSample);
        input.value = src ? src.textContent.replace(/^\n/, "") : "";
        output.innerHTML = render(parse(input.value));
      });
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parse: parse, render: render };
  } else if (typeof document$ !== "undefined") {
    document$.subscribe(init);
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
