// Book features: chapter labels with reading time, reading progress
// (mark a page as read, check marks in the sidebar, progress on the home page)
// and "continue where you left off". Everything is stored in this browser only.

(function () {
  "use strict";

  var READ_KEY = "econ-toolkit-read";
  var LAST_KEY = "econ-toolkit-last";

  function load(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable */
    }
  }

  // Site root as an absolute path, from Material's config ("base")
  function rootPath() {
    var cfg = document.getElementById("__config");
    var base = cfg ? JSON.parse(cfg.textContent).base : ".";
    return new URL(base + "/", location.href).pathname.replace(/\/+$/, "/");
  }

  function keyFor(href) {
    var path = new URL(href, location.href).pathname;
    var root = rootPath();
    return path.indexOf(root) === 0 ? path.slice(root.length) : path;
  }

  function sidebarLinks() {
    return Array.prototype.slice.call(
      document.querySelectorAll(".md-sidebar--primary .md-nav__link[href]")
    ).filter(function (a) {
      var href = a.getAttribute("href");
      return href && href.indexOf("#") === -1;
    });
  }

  function activeLabel() {
    var active = document.querySelector(".md-sidebar--primary .md-nav__link--active");
    return active ? active.textContent.trim() : "";
  }

  // Chapter label and reading time --------------------------------------
  function addChapterLabel(article, isHome) {
    if (isHome || article.querySelector(".chapter-label")) return;
    var h1 = article.querySelector("h1");
    if (!h1) return;

    var parts = [];
    var label = activeLabel();
    var num = label.match(/^(\d+)\s/);
    var letter = label.match(/^([A-Z])\s{2}/);
    if (num) parts.push("Chapter " + num[1]);
    else if (letter) parts.push("Appendix " + letter[1]);

    var clone = article.cloneNode(true);
    clone.querySelectorAll("pre, .highlight, script, .md-content__button").forEach(function (el) {
      el.remove();
    });
    var words = clone.textContent.split(/\s+/).filter(Boolean).length;
    var minutes = Math.max(1, Math.round(words / 220));
    parts.push(minutes + " min read");

    var p = document.createElement("p");
    p.className = "chapter-label";
    p.textContent = parts.join(" · ");
    h1.parentNode.insertBefore(p, h1);
  }

  // Reading progress -------------------------------------------------------
  function markSidebar(read) {
    sidebarLinks().forEach(function (a) {
      a.classList.toggle("is-read", !!read[keyFor(a.getAttribute("href"))]);
    });
  }

  function addReadButton(article, key, read, isHome) {
    if (isHome || article.querySelector(".read-toggle")) return;
    var wrap = document.createElement("div");
    wrap.className = "read-toggle";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "md-button";
    function paint() {
      var done = !!read[key];
      btn.textContent = done ? "✓ Read" : "Mark as read";
      btn.classList.toggle("md-button--primary", done);
      btn.setAttribute("aria-pressed", done ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      if (read[key]) delete read[key];
      else read[key] = Date.now();
      save(READ_KEY, read);
      paint();
      markSidebar(read);
    });
    paint();
    wrap.appendChild(btn);
    var note = document.createElement("span");
    note.textContent = "Saved in this browser.";
    wrap.appendChild(note);
    article.appendChild(wrap);
  }

  function fillHomeProgress(read) {
    var box = document.getElementById("reading-progress");
    if (!box) return;
    var links = sidebarLinks().filter(function (a) {
      return keyFor(a.getAttribute("href")) !== "";
    });
    var seen = {};
    var total = 0;
    var done = 0;
    links.forEach(function (a) {
      var k = keyFor(a.getAttribute("href"));
      if (seen[k]) return;
      seen[k] = true;
      total += 1;
      if (read[k]) done += 1;
    });
    var last = load(LAST_KEY, null);
    var html = "";
    if (done > 0 || last) {
      html += '<div class="rp-bar"><span style="width:' + (100 * done) / total + '%"></span></div>';
      html += "<p>You have read <strong>" + done + "</strong> of " + total + " pages.";
      if (last && last.key) {
        html += ' <a href="' + rootRelative(last.key) + '">Continue with “' +
          escapeHTML(last.title) + "” →</a>";
      }
      html += "</p>";
    } else {
      html = "<p>Mark pages as read with the button at the end of each page, and your progress shows here.</p>";
    }
    box.innerHTML = html;
  }

  function rootRelative(key) {
    var cfg = document.getElementById("__config");
    var base = cfg ? JSON.parse(cfg.textContent).base : ".";
    return base.replace(/\/$/, "") + "/" + key;
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function init() {
    var article = document.querySelector(".md-content__inner");
    if (!article) return;
    var key = keyFor(location.href);
    var isHome = key === "" || key === "index.html";
    if (key.indexOf("print_page") === 0) return;   // the printable whole-book page
    var read = load(READ_KEY, {});

    addChapterLabel(article, isHome);
    addReadButton(article, key, read, isHome);
    markSidebar(read);
    fillHomeProgress(read);

    if (!isHome) {
      var h1 = article.querySelector("h1");
      save(LAST_KEY, { key: key, title: h1 ? h1.textContent.replace(/¶$/, "").trim() : document.title });
    }
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
