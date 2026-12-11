(function () {
  "use strict";

  var WHATSAPP = "https://wa.me/918200209826";
  var INSTAGRAM = "https://instagram.com/";
  var busy = false;

  function isMobile() {
    return window.matchMedia("(max-width: 800px)").matches;
  }

  function setMenuOpen(open) {
    document.body.classList.toggle("menu-open", !!open);
    var btn = document.querySelector('[data-testid="mobile-menu-button"]');
    if (!btn) return;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function decorateLink(link, index) {
    if (link.dataset.editorialLink === "1") return;
    var text = (link.textContent || "").trim();
    if (!text) return;
    link.textContent = "";

    var label = document.createElement("span");
    label.className = "nav-label";
    label.textContent = text;

    var num = document.createElement("span");
    num.className = "nav-index";
    num.textContent = pad(index + 1);

    link.appendChild(label);
    link.appendChild(num);
    link.dataset.editorialLink = "1";
  }

  function ensureChrome(nav) {
    var links = Array.prototype.slice.call(
      nav.querySelectorAll(":scope > a, :scope > .mobile-nav-links > a")
    );

    // Prefer flat structure: nav > a (React default)
    var list = nav.querySelector(":scope > .mobile-nav-links");
    if (!list) {
      list = document.createElement("div");
      list.className = "mobile-nav-links";
      links.forEach(function (a) {
        list.appendChild(a);
      });
      // Insert after kicker if present, else at top
      var kickerExisting = nav.querySelector(".mobile-nav-kicker");
      if (kickerExisting) {
        kickerExisting.insertAdjacentElement("afterend", list);
      } else {
        nav.insertBefore(list, nav.firstChild);
      }
      links = Array.prototype.slice.call(list.querySelectorAll("a"));
    } else {
      links = Array.prototype.slice.call(list.querySelectorAll("a"));
    }

    links.forEach(decorateLink);

    if (!nav.querySelector(".mobile-nav-kicker")) {
      var kicker = document.createElement("div");
      kicker.className = "mobile-nav-kicker";
      kicker.textContent = "Menu / DLS Interior";
      nav.insertBefore(kicker, nav.firstChild);
    }

    if (!nav.querySelector(".mobile-nav-footer")) {
      var footer = document.createElement("div");
      footer.className = "mobile-nav-footer";
      footer.innerHTML =
        '<a class="mobile-nav-cta" href="' +
        WHATSAPP +
        '" target="_blank" rel="noreferrer"><span>Start a conversation</span><span aria-hidden="true">↗</span></a>' +
        '<div class="mobile-nav-meta"><span>Mumbai · India</span><a href="' +
        INSTAGRAM +
        '" target="_blank" rel="noreferrer">Instagram</a></div>';
      nav.appendChild(footer);
    }

    // Wrap content once for padding layout
    if (!nav.querySelector(":scope > .mobile-nav-inner")) {
      var inner = document.createElement("div");
      inner.className = "mobile-nav-inner";
      while (nav.firstChild) {
        inner.appendChild(nav.firstChild);
      }
      nav.appendChild(inner);
    }
  }

  function syncFromDom() {
    if (busy) return;
    busy = true;
    try {
      if (!isMobile()) {
        setMenuOpen(false);
        return;
      }
      var nav = document.querySelector("nav.mobile-nav");
      if (nav) {
        ensureChrome(nav);
        setMenuOpen(true);
      } else {
        setMenuOpen(false);
      }
    } finally {
      busy = false;
    }
  }

  function closeViaButton() {
    if (!document.querySelector("nav.mobile-nav")) return;
    var btn = document.querySelector('[data-testid="mobile-menu-button"]');
    if (btn) btn.click();
  }

  function boot() {
    syncFromDom();

    var root = document.getElementById("root") || document.body;
    var timer = null;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(syncFromDom, 20);
    }).observe(root, { childList: true, subtree: true });

    document.addEventListener(
      "click",
      function (e) {
        var link = e.target.closest && e.target.closest(".mobile-nav-links a");
        if (!link) return;
        // Ensure React route change also dismisses the overlay
        setTimeout(closeViaButton, 30);
      },
      true
    );

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!document.body.classList.contains("menu-open")) return;
      closeViaButton();
    });

    window.addEventListener("resize", function () {
      if (!isMobile()) setMenuOpen(false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
