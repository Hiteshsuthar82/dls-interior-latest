(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu ----------------------------------------------------------- */

  var menuButton = document.querySelector(".mobile-menu");

  function setMenuOpen(open) {
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuButton) {
    menuButton.addEventListener("click", function () {
      setMenuOpen(!document.body.classList.contains("menu-open"));
    });

    var backdrop = document.querySelector(".mobile-nav-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setMenuOpen(false);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenuOpen(false);
    });

    window.matchMedia("(max-width: 800px)").addEventListener("change", function (e) {
      if (!e.matches) setMenuOpen(false);
    });
  }

  /* Scroll reveal: fade sections up once as they enter the viewport ------- */

  var revealItems = document.querySelectorAll(".reveal, .practice-stage");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Home video: play only while on screen ----------------------------------- */

  var video = document.querySelector(".practice-video");

  if (video && !reduceMotion && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) video.play().catch(function () {});
        else video.pause();
      },
      { threshold: 0.2 }
    ).observe(video);
  }

  /* Hero parallax: image drifts down up to 120px as the hero scrolls away -- */

  var hero = document.querySelector(".hero");
  var heroImage = hero && hero.querySelector(".hero-image");

  if (heroImage && !reduceMotion) {
    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var progress = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
          heroImage.style.transform = "translateY(" + progress * 120 + "px)";
          ticking = false;
        });
      },
      { passive: true }
    );
  }
})();
