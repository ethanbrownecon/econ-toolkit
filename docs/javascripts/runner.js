// Run R and Python code blocks in the browser.
// R runs with webR (https://docs.r-wasm.org/webr/) and Python with Pyodide
// (https://pyodide.org/). Both load only when a reader first presses Run.
// Running a block first runs the earlier blocks of the same language on the
// page, so variables and data carry over, as in a script.

(function () {
  "use strict";

  var WEBR_URL = "https://webr.r-wasm.org/latest/webr.mjs";
  var PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.28.0/full/";

  var engines = {};          // started engines, by language
  var queue = Promise.resolve();

  // Which blocks can run --------------------------------------------------
  function langOf(block) {
    if (block.classList.contains("language-r")) return "r";
    if (block.classList.contains("language-python")) return "python";
    return null;
  }

  function codeOf(block) {
    var code = block.querySelector("code");
    return code ? code.textContent : "";
  }

  // Python blocks that use pyfixest cannot run: it needs compiled code that
  // Pyodide does not have. Neither can later Python blocks on that page.
  function pythonBlocked(blocks, upto) {
    for (var i = 0; i <= upto; i++) {
      if (langOf(blocks[i]) === "python" && /pyfixest|\bpf\./.test(codeOf(blocks[i]))) return true;
    }
    return false;
  }

  // R ------------------------------------------------------------------------
  function startR(status) {
    if (engines.r) return engines.r;
    status("Starting R in your browser. This takes about 10 seconds the first time…");
    engines.r = import(WEBR_URL).then(function (mod) {
      var webR = new mod.WebR();
      return webR.init().then(function () {
        return webR.evalRVoid("options(width = 80)").then(function () { return { webR: webR, installed: {} }; });
      });
    });
    return engines.r;
  }

  function rPackages(code) {
    var pkgs = {};
    var re = /(?:library|require|requireNamespace)\(\s*["']?([A-Za-z][\w.]*)["']?|([A-Za-z][\w.]*)::|package\s*=\s*["']([A-Za-z][\w.]*)["']/g;
    var m;
    while ((m = re.exec(code))) pkgs[m[1] || m[2] || m[3]] = true;
    ["base", "stats", "utils", "graphics", "grDevices", "methods"].forEach(function (b) { delete pkgs[b]; });
    return Object.keys(pkgs);
  }

  function runR(code, out, status) {
    return startR(status).then(function (eng) {
      // Skip install.packages(): packages are installed for you below
      var clean = code.replace(/^\s*install\.packages\(.*$/gm, "# (installed automatically in the browser)");
      var need = rPackages(clean).filter(function (p) { return !eng.installed[p]; });
      var install = Promise.resolve();
      if (need.length) {
        status("Installing " + need.join(", ") + " in your browser…");
        install = eng.webR.installPackages(need, { quiet: true }).then(function () {
          need.forEach(function (p) { eng.installed[p] = true; });
        });
      }
      return install.then(function () {
        status("Running…");
        return new eng.webR.Shelter();
      }).then(function (shelter) {
        return shelter.captureR(clean, {
          withAutoprint: true,
          captureStreams: true,
          captureConditions: false,
          captureGraphics: { width: 560, height: 360 }
        }).then(function (res) {
          res.output.forEach(function (o) {
            if (o.type === "stdout" || o.type === "stderr") addText(out, o.data, o.type === "stderr");
          });
          (res.images || []).forEach(function (img) {
            var canvas = document.createElement("canvas");
            canvas.width = img.width; canvas.height = img.height;
            canvas.getContext("2d").drawImage(img, 0, 0);
            out.appendChild(canvas);
          });
          return shelter.purge();
        }, function (err) {
          return shelter.purge().then(function () { throw err; });
        });
      });
    });
  }

  // Python ---------------------------------------------------------------------
  function startPython(status) {
    if (engines.python) return engines.python;
    status("Starting Python in your browser. This takes about 10 seconds the first time…");
    engines.python = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = PYODIDE_URL + "pyodide.js";
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Could not load Python")); };
      document.head.appendChild(s);
    }).then(function () {
      return window.loadPyodide({ indexURL: PYODIDE_URL });
    }).then(function (py) {
      return py.loadPackage(["micropip", "matplotlib", "pandas"]).then(function () {
        return py.runPythonAsync([
          "import micropip",
          "await micropip.install(['pyodide-http'])",
          "import pyodide_http; pyodide_http.patch_all()",
          "import matplotlib; matplotlib.use('Agg')"
        ].join("\n"));
      }).then(function () { return { py: py, installed: {} }; });
    });
    return engines.python;
  }

  function runPython(code, out, status) {
    return startPython(status).then(function (eng) {
      var py = eng.py;
      var extra = [];
      if (/\bimport wooldridge\b/.test(code) && !eng.installed.wooldridge) extra.push("wooldridge");
      status("Loading packages…");
      return py.loadPackagesFromImports(code).then(function () {
        if (!extra.length) return;
        return py.runPythonAsync("import micropip\nawait micropip.install(" + JSON.stringify(extra) + ")").then(function () {
          extra.forEach(function (p) { eng.installed[p] = true; });
        });
      }).then(function () {
        status("Running…");
        var buffer = [];
        py.setStdout({ batched: function (s) { buffer.push(s); } });
        py.setStderr({ batched: function (s) { buffer.push(s); } });
        return py.runPythonAsync(code).then(function (value) {
          if (buffer.length) addText(out, buffer.join("\n"));
          if (value !== undefined && value !== null) {
            var text;
            try {
              if (typeof value !== "object") text = String(value);
              else text = value.to_string ? value.to_string() : py.pyimport("builtins").str(value);
            } catch (e) {
              text = String(value);
            }
            if (value.destroy) value.destroy();
            if (text && text !== "None") addText(out, text);
          }
          return py.runPythonAsync([
            "import io, base64",
            "import matplotlib.pyplot as _plt",
            "_imgs = []",
            "for _n in _plt.get_fignums():",
            "    _b = io.BytesIO(); _plt.figure(_n).savefig(_b, format='png', dpi=90, bbox_inches='tight')",
            "    _imgs.append(base64.b64encode(_b.getvalue()).decode())",
            "_plt.close('all')",
            "_imgs"
          ].join("\n"));
        }, function (err) {
          if (buffer.length) addText(out, buffer.join("\n"));
          throw err;
        }).then(function (imgs) {
          var list = imgs && imgs.toJs ? imgs.toJs() : [];
          list.forEach(function (b64) {
            var img = document.createElement("img");
            img.src = "data:image/png;base64," + b64;
            img.alt = "Chart produced by the code above";
            out.appendChild(img);
          });
          if (imgs && imgs.destroy) imgs.destroy();
        });
      });
    });
  }

  // Output panel -------------------------------------------------------------
  function addText(out, text, isErr) {
    if (!text) return;
    var pre = document.createElement("pre");
    pre.className = isErr ? "run-err" : "run-text";
    pre.textContent = text;
    out.appendChild(pre);
  }

  function panelFor(block) {
    var next = block.nextElementSibling;
    if (next && next.classList.contains("run-out")) return next;
    var out = document.createElement("div");
    out.className = "run-out";
    out.setAttribute("aria-live", "polite");
    block.parentNode.insertBefore(out, block.nextSibling);
    return out;
  }

  function friendlyError(err) {
    var msg = (err && (err.message || String(err))) || "Unknown error";
    msg = msg.replace(/^PythonError: /, "");
    var lines = msg.trim().split("\n");
    var last = lines[lines.length - 1];
    if (/HTTP|fetch|NetworkError|cannot open URL|Failed to execute 'send'/i.test(msg)) {
      last += "\nThe website this code downloads from may block browsers. Run it on your own computer instead.";
    }
    if (/No such file|cannot open file|FileNotFoundError/i.test(msg)) {
      last += "\nThis code reads a file from your own computer, which the browser cannot see.";
    }
    return last;
  }

  // Wire up buttons ------------------------------------------------------------
  function init() {
    var article = document.querySelector(".md-content__inner");
    if (!article || article.dataset.runReady) return;
    article.dataset.runReady = "1";
    var blocks = Array.prototype.slice.call(article.querySelectorAll("div.highlight.language-r, div.highlight.language-python"));
    blocks.forEach(function (block, idx) {
      var lang = langOf(block);
      if (!codeOf(block).trim()) return;
      if (lang === "python" && pythonBlocked(blocks, idx)) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "run-btn";
      btn.textContent = "▶ Run";
      btn.title = "Run this code in your browser";
      btn.addEventListener("click", function () { run(blocks, idx, btn); });
      block.classList.add("has-run");
      block.appendChild(btn);
    });
  }

  function run(blocks, idx, btn) {
    var lang = langOf(blocks[idx]);
    var out = panelFor(blocks[idx]);
    out.innerHTML = "";
    var status = document.createElement("p");
    status.className = "run-status";
    out.appendChild(status);
    function say(t) { status.textContent = t; }
    btn.disabled = true;
    var runner = lang === "r" ? runR : runPython;

    queue = queue.then(function () {
      // Run earlier blocks of the same language first, once each
      var chain = Promise.resolve();
      blocks.slice(0, idx).forEach(function (b) {
        if (langOf(b) !== lang || b.dataset.ran) return;
        chain = chain.then(function () {
          say("Running the earlier " + (lang === "r" ? "R" : "Python") + " code on this page first…");
          return runner(codeOf(b), document.createElement("div"), say).then(function () {
            b.dataset.ran = "1";
          }, function () { b.dataset.ran = "1"; });
        });
      });
      return chain.then(function () {
        return runner(codeOf(blocks[idx]), out, say);
      }).then(function () {
        blocks[idx].dataset.ran = "1";
        status.textContent = out.children.length > 1 ? "Output" : "Done (no output)";
      }, function (err) {
        status.textContent = "Error";
        addText(out, friendlyError(err), true);
      }).then(function () { btn.disabled = false; });
    });
  }

  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
