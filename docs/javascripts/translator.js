// Command translator for docs/reference/translator.md.
// Rows come from translator-data.json, built by scripts/make_translator.py.

(function () {
  "use strict";

  var SOURCES = {
    "from-stata": { label: "Stata", href: "../../languages/from-stata/" },
    "from-excel": { label: "Excel", href: "../../languages/from-excel/" },
    "from-r": { label: "R to Python", href: "../../languages/from-r/" }
  };

  function plain(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    return d.textContent.toLowerCase();
  }

  function init() {
    var root = document.getElementById("tr-app");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";

    var input = root.querySelector("[data-tr=q]");
    var source = root.querySelector("[data-tr=source]");
    var count = root.querySelector("[data-tr=count]");
    var body = root.querySelector("[data-tr=body]");
    var rows = [];

    function render() {
      var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = rows.filter(function (r) {
        if (source.value !== "all" && r.page !== source.value) return false;
        return words.every(function (w) { return r._text.indexOf(w) >= 0; });
      });
      count.textContent = shown.length + " of " + rows.length + " tasks";
      body.innerHTML = shown.slice(0, 200).map(function (r) {
        var src = SOURCES[r.page];
        var task = (r.page === "from-excel" ? "<span class=\"tr-tag\">Excel</span> " : "") + r.task;
        return "<tr><td>" + task + "<div class=\"tr-sec\"><a href=\"" + src.href + "\">" +
          r.section + "</a></div></td><td>" + (r.stata || "—") + "</td><td>" +
          (r.r || "—") + "</td><td>" + (r.python || "—") + "</td></tr>";
      }).join("") || "<tr><td colspan=\"4\">No matches. Try a shorter word, such as <code>merge</code>.</td></tr>";
    }

    input.addEventListener("input", render);
    source.addEventListener("change", render);

    fetch(root.dataset.src)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        rows = data.map(function (r) {
          r._text = [r.task, r.section, r.stata, r.r, r.python].map(plain).join(" ");
          return r;
        });
        var q = new URLSearchParams(location.search).get("q");
        if (q) input.value = q;
        render();
      })
      .catch(function () { count.textContent = "Could not load the translations. Try reloading."; });
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
