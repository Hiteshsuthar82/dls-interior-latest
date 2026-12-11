(function () {
  "use strict";

  /**
   * Add new logos here later:
   * { name: "Brand", src: "./assets/clients/brand.png" }
   */
  var CLIENT_LOGOS = [
    { name: "Everest", src: "./assets/clients/everest.png" },
    { name: "Shemaroo", src: "./assets/clients/shemaroo.png" },
    { name: "Gagangiri", src: "./assets/clients/gagangiri.png" },
    { name: "Gold's Gym", src: "./assets/clients/golds-gym.png" },
    { name: "Enom", src: "./assets/clients/enom.png" },
  ];

  var busy = false;

  function buildLogoItem(logo) {
    var item = document.createElement("div");
    item.className = "clients-marquee-item";
    var img = document.createElement("img");
    img.src = logo.src;
    img.alt = logo.name;
    img.loading = "lazy";
    img.decoding = "async";
    item.appendChild(img);
    return item;
  }

  function buildGroup() {
    var group = document.createElement("div");
    group.className = "clients-marquee-group";
    // Repeat once so short logo sets still feel dense
    var sequence = CLIENT_LOGOS.concat(CLIENT_LOGOS);
    sequence.forEach(function (logo) {
      group.appendChild(buildLogoItem(logo));
    });
    return group;
  }

  function enhanceSection(section) {
    if (!section) return;
    if (section.querySelector(".clients-marquee")) return;

    var list = section.querySelector(".client-list, [data-testid='client-list']");
    if (!list) return;

    var marquee = document.createElement("div");
    marquee.className = "clients-marquee";
    marquee.setAttribute("data-testid", "clients-marquee");
    marquee.setAttribute("aria-label", "Client logos");

    var track = document.createElement("div");
    track.className = "clients-marquee-track";

    // Two identical groups → seamless translateX(-50%) loop
    track.appendChild(buildGroup());
    track.appendChild(buildGroup());
    marquee.appendChild(track);

    list.replaceWith(marquee);
  }

  function sync() {
    if (busy) return;
    busy = true;
    try {
      var section =
        document.querySelector('[data-testid="clients-section"]') ||
        document.querySelector(".clients-section");
      if (section) enhanceSection(section);
    } finally {
      busy = false;
    }
  }

  function boot() {
    sync();
    var root = document.getElementById("root") || document.body;
    var timer = null;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(sync, 40);
    }).observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
