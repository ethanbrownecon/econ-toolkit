// Flashcards for docs/resources/flashcards.md.
// Cards come from flashcard-data.json, built by scripts/make_dictionary.py.
// Progress (which cards you know) is saved in this browser only.

(function () {
  "use strict";

  var STORAGE_KEY = "econ-toolkit-flashcards-known";

  function loadKnown() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
    } catch (e) {
      return new Set();
    }
  }

  function saveKnown(known) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(known)));
    } catch (e) {
      /* storage unavailable: progress lasts for this visit only */
    }
  }

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function cardId(card) {
    return card.deck + ":" + card.term;
  }

  function init() {
    var root = document.getElementById("fc-app");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";

    var els = {
      deck: root.querySelector("[data-fc=deck]"),
      topic: root.querySelector("[data-fc=topic]"),
      side: root.querySelector("[data-fc=side]"),
      hideKnown: root.querySelector("[data-fc=hide-known]"),
      shuffle: root.querySelector("[data-fc=shuffle]"),
      reset: root.querySelector("[data-fc=reset]"),
      card: root.querySelector("[data-fc=card]"),
      inner: root.querySelector("[data-fc=inner]"),
      front: root.querySelector("[data-fc=front]"),
      back: root.querySelector("[data-fc=back]"),
      prev: root.querySelector("[data-fc=prev]"),
      next: root.querySelector("[data-fc=next]"),
      again: root.querySelector("[data-fc=again]"),
      got: root.querySelector("[data-fc=got]"),
      status: root.querySelector("[data-fc=status]"),
      bar: root.querySelector("[data-fc=bar]"),
    };

    var all = [];
    var order = [];
    var pos = 0;
    var flipped = false;
    var known = loadKnown();

    function faceHTML(card, showTerm) {
      var chip = '<span class="fc-chip">' + card.topic + "</span>";
      if (showTerm) {
        return chip + '<p class="fc-term">' + card.term + "</p>";
      }
      return chip + '<p class="fc-definition">' + card.definition + "</p>";
    }

    function filtered() {
      return all.filter(function (c) {
        if (els.deck.value !== "all" && c.deck !== els.deck.value) return false;
        if (els.topic.value !== "all" && c.topic !== els.topic.value) return false;
        if (els.hideKnown.checked && known.has(cardId(c))) return false;
        return true;
      });
    }

    function fillTopics() {
      var current = els.topic.value;
      var topics = Array.from(
        new Set(
          all
            .filter(function (c) {
              return els.deck.value === "all" || c.deck === els.deck.value;
            })
            .map(function (c) {
              return c.topic;
            })
        )
      ).sort();
      els.topic.innerHTML =
        '<option value="all">All topics</option>' +
        topics
          .map(function (t) {
            return '<option value="' + t + '">' + t + "</option>";
          })
          .join("");
      els.topic.value = topics.indexOf(current) >= 0 ? current : "all";
    }

    function rebuild(keepShuffle) {
      order = filtered();
      if (keepShuffle) shuffle(order);
      pos = 0;
      render();
    }

    function render() {
      flipped = false;
      els.inner.classList.remove("is-flipped");
      var deckSize = all.filter(function (c) {
        return els.deck.value === "all" || c.deck === els.deck.value;
      });
      var knownCount = deckSize.filter(function (c) {
        return known.has(cardId(c));
      }).length;
      els.bar.style.width = deckSize.length ? (100 * knownCount) / deckSize.length + "%" : "0";

      if (!order.length) {
        els.front.innerHTML =
          '<p class="fc-term">' +
          (els.hideKnown.checked ? "You know every card here!" : "No cards match") +
          "</p>";
        els.back.innerHTML = "";
        els.status.textContent =
          "Known: " + knownCount + " of " + deckSize.length +
          ". Untick “Hide cards I know” or reset progress to study them again.";
        [els.prev, els.next, els.again, els.got, els.card].forEach(function (b) {
          b.disabled = true;
        });
        return;
      }
      [els.prev, els.next, els.again, els.got, els.card].forEach(function (b) {
        b.disabled = false;
      });

      var card = order[pos];
      var termFirst = els.side.value === "term";
      els.front.innerHTML = faceHTML(card, termFirst);
      els.back.innerHTML = faceHTML(card, !termFirst);
      els.card.setAttribute("aria-label", "Flashcard. Press to flip.");
      var mark = known.has(cardId(card)) ? " ✓ known" : "";
      els.status.textContent =
        "Card " + (pos + 1) + " of " + order.length + mark +
        " · Known: " + knownCount + " of " + deckSize.length;
    }

    function flip() {
      if (!order.length) return;
      flipped = !flipped;
      els.inner.classList.toggle("is-flipped", flipped);
    }

    function move(step) {
      if (!order.length) return;
      pos = (pos + step + order.length) % order.length;
      render();
    }

    function mark(isKnown) {
      if (!order.length) return;
      var id = cardId(order[pos]);
      if (isKnown) known.add(id);
      else known.delete(id);
      saveKnown(known);
      if (isKnown && els.hideKnown.checked) {
        order.splice(pos, 1);
        if (pos >= order.length) pos = 0;
        render();
      } else {
        move(1);
      }
    }

    els.card.addEventListener("click", flip);
    els.prev.addEventListener("click", function () { move(-1); });
    els.next.addEventListener("click", function () { move(1); });
    els.got.addEventListener("click", function () { mark(true); });
    els.again.addEventListener("click", function () { mark(false); });
    els.shuffle.addEventListener("click", function () { rebuild(true); });
    els.reset.addEventListener("click", function () {
      if (!window.confirm("Forget which cards you know?")) return;
      known = new Set();
      saveKnown(known);
      rebuild(false);
    });
    els.deck.addEventListener("change", function () { fillTopics(); rebuild(false); });
    [els.topic, els.hideKnown].forEach(function (el) {
      el.addEventListener("change", function () { rebuild(false); });
    });
    els.side.addEventListener("change", render);

    root.addEventListener("keydown", function (e) {
      if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
      var key = e.key.toLowerCase();
      if (key === " " || key === "enter") { e.preventDefault(); flip(); }
      else if (key === "arrowright") { e.preventDefault(); move(1); }
      else if (key === "arrowleft") { e.preventDefault(); move(-1); }
      else if (key === "y") { mark(true); }
      else if (key === "n") { mark(false); }
    });

    fetch(root.dataset.src)
      .then(function (r) { return r.json(); })
      .then(function (cards) {
        all = cards;
        fillTopics();
        rebuild(true);
      })
      .catch(function () {
        els.front.innerHTML = '<p class="fc-term">Could not load the flashcards. Try reloading the page.</p>';
      });
  }

  // Material's instant navigation swaps pages without a full reload
  if (typeof document$ !== "undefined") {
    document$.subscribe(init);
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
