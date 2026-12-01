// "Which method should I use?" question-by-question guide on docs/econometrics/index.md.

(function () {
  "use strict";

  // Each question has answers that lead to another question or to a result.
  var Q = {
    start: {
      q: "Can you decide who gets the treatment, at random?",
      hint: "For example, you run the experiment or survey yourself.",
      a: [["Yes", "r_experiment"], ["No, I am using data on what already happened", "cutoff"]]
    },
    cutoff: {
      q: "Does treatment depend on a score crossing a cutoff?",
      hint: "A test score, an age, a vote share or an income threshold that decides who is treated.",
      a: [["Yes", "r_rd"], ["No", "instrument"]]
    },
    instrument: {
      q: "Is there something as good as random that changes who gets treated, but affects the outcome only through the treatment?",
      hint: "Distance, a lottery, the weather, a policy rule. Be honest: this is hard to find.",
      a: [["Yes", "r_iv"], ["No, or I am not sure", "policy"]]
    },
    policy: {
      q: "Did a policy or event affect some units and not others, at a known time, with data from before and after?",
      hint: "Units can be people, firms, counties, states or countries.",
      a: [["Yes", "howmany"], ["No", "panel"]]
    },
    howmany: {
      q: "How many units were treated?",
      hint: "",
      a: [["One or a few, such as a single state or country", "r_synth"], ["Many", "timing"]]
    },
    timing: {
      q: "Did the treated units start treatment at the same time?",
      hint: "",
      a: [["Yes, all at once", "r_did"], ["No, at different times", "r_did_staggered"]]
    },
    panel: {
      q: "Do you observe the same units over several periods?",
      hint: "For example, the same workers every year, or the same firms every quarter.",
      a: [["Yes", "r_panel"], ["No, one snapshot", "confounders"]]
    },
    confounders: {
      q: "Can you measure the main factors that affect both the treatment and the outcome?",
      hint: "If something important is unmeasured, such as ability or motivation, answer no.",
      a: [["Yes", "r_ols"], ["No", "r_none"]]
    }
  };

  var R = {
    r_experiment: ["Run a randomized experiment", "../experiments/design/", "Randomization makes treated and control groups alike on average, so a simple difference in means is causal.", "Enough participants for statistical power, and people follow their assignment."],
    r_rd: ["Regression discontinuity", "rd/", "Compare units just above and just below the cutoff. Near the cutoff, who is treated is as good as random.", "No one can precisely manipulate their score around the cutoff.", "../projects/replication-hansen/"],
    r_iv: ["Instrumental variables", "iv/", "Use only the part of the treatment that the instrument moves.", "The instrument affects the outcome only through the treatment (exclusion), and strongly moves the treatment (relevance).", "../projects/replication-card/"],
    r_synth: ["Synthetic control or synthetic DiD", "synthetic/", "Build a weighted mix of untreated units that tracks the treated unit before treatment.", "The synthetic unit would have kept tracking the treated unit without the treatment."],
    r_did: ["Difference-in-differences", "did/", "Compare the change over time in the treated group with the change in the control group.", "Parallel trends: without treatment, both groups would have changed by the same amount.", "../projects/replication-card-krueger/"],
    r_did_staggered: ["Difference-in-differences with staggered timing", "did/#part-3-staggered-timing-and-why-twfe-can-mislead", "Use an estimator built for different start dates, such as Callaway and Sant'Anna, and check it against two-way fixed effects.", "Parallel trends, and no effects before treatment starts.", "../projects/replication-castle/"],
    r_panel: ["Panel fixed effects", "panel/", "Compare each unit with itself over time, removing everything about it that does not change.", "Unmeasured factors that bias the estimate do not change over time."],
    r_ols: ["Linear regression with controls, or matching", "ols/", "Control for the confounders directly, or compare treated and untreated units that look alike.", "No important confounder is left out (selection on observables).", "../projects/replication-lalonde/"],
    r_none: ["Look for a better design first", "#the-core-problem-correlation-is-not-causation", "With unmeasured confounders and no natural experiment, a regression shows a correlation, not a causal effect. You can still describe patterns honestly, or look for a policy change, cutoff or instrument in other data.", "Be clear in your writing that the results are correlations."]
  };

  function init() {
    var root = document.getElementById("mc-app");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var path = [];
    var binary = null;

    function button(label, onClick, cls) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "md-button" + (cls ? " " + cls : "");
      b.textContent = label;
      b.addEventListener("click", onClick);
      return b;
    }

    function show(id) {
      root.innerHTML = "";
      var step = document.createElement("p");
      step.className = "mc-step";
      step.textContent = id.indexOf("r_") === 0 ? "Suggestion" : "Question " + (path.length + 1);
      root.appendChild(step);

      if (id.indexOf("r_") === 0) {
        var r = R[id];
        var html = '<p class="mc-q"><a href="' + r[1] + '">' + r[0] + " →</a></p>" +
          "<p>" + r[2] + "</p><p><strong>Key assumption:</strong> " + r[3] + "</p>";
        if (r[4]) html += '<p><strong>Try it:</strong> <a href="' + r[4] + '">a guided replication that uses this method</a>.</p>';
        if (binary) html += '<p><strong>Your outcome is yes or no:</strong> the same design works with a linear probability model, or see <a href="logit/">logit and probit</a>.</p>';
        var div = document.createElement("div");
        div.innerHTML = html;
        root.appendChild(div);
      } else {
        var node = Q[id];
        var q = document.createElement("p");
        q.className = "mc-q";
        q.textContent = node.q;
        root.appendChild(q);
        if (node.hint) {
          var h = document.createElement("p");
          h.className = "mc-hint";
          h.textContent = node.hint;
          root.appendChild(h);
        }
        var answers = document.createElement("div");
        answers.className = "mc-answers";
        node.a.forEach(function (ans) {
          answers.appendChild(button(ans[0], function () { path.push(id); show(ans[1]); }));
        });
        root.appendChild(answers);
      }

      var nav = document.createElement("div");
      nav.className = "mc-nav";
      if (path.length) nav.appendChild(button("← Back", function () { show(path.pop()); }, "mc-small"));
      if (path.length || id.indexOf("r_") === 0) {
        nav.appendChild(button("Start over", function () { path = []; binary = null; ask(); }, "mc-small"));
      }
      root.appendChild(nav);
    }

    function ask() {
      root.innerHTML = '<p class="mc-step">Before we start</p><p class="mc-q">Is your outcome a yes-or-no variable?</p>' +
        '<p class="mc-hint">For example: employed or not, voted or not, defaulted on a loan or not.</p>';
      var answers = document.createElement("div");
      answers.className = "mc-answers";
      answers.appendChild(button("Yes", function () { binary = true; show("start"); }));
      answers.appendChild(button("No, it is a number such as wages or prices", function () { binary = false; show("start"); }));
      root.appendChild(answers);
    }

    ask();
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
