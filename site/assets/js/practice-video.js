(function () {
  var VIDEO_SRC = "./assets/videos/section-video.mp4";

  // Frame drawn in a 860 x 390 box; outline arcs sit slightly outside it.
  var FRAME_PATH =
    "M150 50C350 25 600 5 780 2C835 0 857 30 857 80L855 300C854 360 830 385 770 388" +
    "C560 392 300 392 70 380C25 377 2 350 2 300C2 230 10 150 40 105C65 70 100 55 150 50Z";
  var ARCS = [
    "M28 98C58 62 108 44 196 36",
    "M628 -16C720 -20 800 -24 846 -18C884 -12 880 40 880 92L876 236",
    "M-16 278C-18 342 -6 382 58 393C98 399 140 401 172 402",
  ];

  var SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach(function (k) {
      el.setAttribute(k, attrs[k]);
    });
    return el;
  }

  function buildStage() {
    var stage = document.createElement("div");
    stage.className = "practice-stage";

    var defs = svgEl("svg", { class: "practice-defs", width: "0", height: "0", "aria-hidden": "true" });
    var clip = svgEl("clipPath", { id: "practice-frame-clip", clipPathUnits: "objectBoundingBox" });
    clip.appendChild(svgEl("path", { d: FRAME_PATH, transform: "scale(0.0011628 0.0025641)" }));
    defs.appendChild(clip);

    var frame = document.createElement("div");
    frame.className = "practice-frame";

    var video = document.createElement("video");
    video.className = "practice-video";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("preload", "metadata");
    video.setAttribute("aria-label", "DLS Interiors — a calm, considered living space");
    video.src = VIDEO_SRC;
    frame.appendChild(video);

    var lines = svgEl("svg", {
      class: "practice-lines",
      viewBox: "-40 -40 940 470",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
    });
    ARCS.forEach(function (d, i) {
      lines.appendChild(svgEl("path", { d: d, pathLength: "100", style: "--arc-delay:" + (0.35 + i * 0.18) + "s" }));
    });

    stage.appendChild(defs);
    stage.appendChild(frame);
    stage.appendChild(lines);
    return { stage: stage, video: video };
  }

  function wireVideo(stage, video) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window)) {
      stage.classList.add("is-visible");
      if (!reduce) video.play().catch(function () {});
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            stage.classList.add("is-visible");
            if (!reduce) video.play().catch(function () {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(stage);
  }

  function enhance() {
    var section = document.querySelector('section.intro-section[data-testid="home-intro"]');
    if (!section || section.querySelector(".practice-stage")) return;
    section.classList.add("has-practice-video");
    var built = buildStage();
    section.appendChild(built.stage);
    wireVideo(built.stage, built.video);
  }

  function start() {
    enhance();
    var root = document.getElementById("root");
    if (root) new MutationObserver(enhance).observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
