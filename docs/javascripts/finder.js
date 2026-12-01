// Data source finder for docs/data/datasets.md.
// Sources come from finder-data.json, built by scripts/make_data_finder.py.

(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function options(select, values, allLabel) {
    select.innerHTML = '<option value="all">' + allLabel + "</option>" +
      values.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + "</option>"; }).join("");
  }

  function unique(list) {
    return Array.from(new Set(list)).sort();
  }

  function init() {
    var root = document.getElementById("df-app");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var q = root.querySelector("[data-df=q]");
    var topic = root.querySelector("[data-df=topic]");
    var where = root.querySelector("[data-df=where]");
    var level = root.querySelector("[data-df=level]");
    var access = root.querySelector("[data-df=access]");
    var api = root.querySelector("[data-df=api]");
    var count = root.querySelector("[data-df=count]");
    var list = root.querySelector("[data-df=list]");
    var data = [];

    function render() {
      var words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = data.filter(function (d) {
        if (topic.value !== "all" && d.topics.indexOf(topic.value) < 0) return false;
        if (where.value !== "all" && d.where !== where.value) return false;
        if (level.value !== "all" && d.level !== level.value) return false;
        if (access.value !== "all" && d.access !== access.value) return false;
        if (api.checked && !d.api) return false;
        return words.every(function (w) { return d._text.indexOf(w) >= 0; });
      });
      count.textContent = shown.length + " of " + data.length + " sources";
      list.innerHTML = shown.map(function (d) {
        return '<li><a href="' + esc(d.url) + '">' + esc(d.name) + "</a>" +
          '<span class="df-what">' + esc(d.what) + "</span>" +
          '<span class="df-meta">' + [d.where, d.level, d.access].concat(d.api ? ["API"] : []).map(esc).join(" · ") +
          " · " + d.topics.map(esc).join(", ") + "</span></li>";
      }).join("") || "<li>No sources match. Remove a filter, or try <a href=\"https://datasetsearch.research.google.com/\">Google Dataset Search</a>.</li>";
    }

    [q, topic, where, level, access, api].forEach(function (el) {
      el.addEventListener(el === q ? "input" : "change", render);
    });

    fetch(root.dataset.src)
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        data = rows.map(function (d) {
          d._text = (d.name + " " + d.what + " " + d.topics.join(" ")).toLowerCase();
          return d;
        });
        options(topic, unique([].concat.apply([], data.map(function (d) { return d.topics; }))), "Any topic");
        options(where, unique(data.map(function (d) { return d.where; })), "Anywhere");
        options(level, unique(data.map(function (d) { return d.level; })), "Any unit");
        options(access, ["Open download", "Free account", "Through your university", "Application"], "Any access");
        render();
      })
      .catch(function () { count.textContent = "Could not load the sources. Try reloading."; });
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
