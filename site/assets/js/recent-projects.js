(function () {
  "use strict";

  var YEAR_BY_NAME = {
    "The Nair Residence": "2024",
    "Monsoon House": "2023",
    "The Grain Room": "2024",
    "Ecru Office": "2022",
  };

  function categoryFromType(type) {
    if (!type) return "Project";
    return String(type).split("/")[0].trim().toUpperCase();
  }

  function enhanceCard(card) {
    if (!card || card.dataset.rpEnhanced === "1") return;

    var thumb = card.querySelector(".recent-project-thumb");
    var meta = card.querySelector(".recent-project-meta");
    var img = card.querySelector("img");
    var titleEl = meta && meta.querySelector("h3");
    var typeEl = meta && meta.querySelector("p");
    if (!thumb || !meta || !img || !titleEl) return;

    var name = (titleEl.textContent || "").trim();
    var type = (typeEl && typeEl.textContent) || "";
    var year = YEAR_BY_NAME[name] || "";

    var media = document.createElement("div");
    media.className = "recent-project-media";

    var badge = document.createElement("span");
    badge.className = "project-badge";
    badge.textContent = categoryFromType(type);

    var arrow = document.createElement("span");
    arrow.className = "project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';

    thumb.replaceWith(media);
    media.appendChild(badge);
    media.appendChild(img);
    media.appendChild(arrow);

    if (typeEl) {
      var row = document.createElement("div");
      row.className = "project-meta-row";
      var detail = document.createElement("span");
      detail.textContent = type.trim();
      row.appendChild(detail);
      if (year) {
        var yearEl = document.createElement("span");
        yearEl.className = "project-year";
        yearEl.textContent = year;
        row.appendChild(yearEl);
      }
      typeEl.replaceWith(row);
    }

    card.dataset.rpEnhanced = "1";
  }

  function enhance() {
    var section = document.querySelector('[data-testid="recent-projects-section"]');
    if (section) section.querySelectorAll(".recent-project").forEach(enhanceCard);
  }

  function boot() {
    enhance();
    var timer = null;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(enhance, 50);
    }).observe(document.getElementById("root"), { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
