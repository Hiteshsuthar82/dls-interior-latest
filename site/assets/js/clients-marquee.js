(function () {
  "use strict";

  // Add new client logos here; files live in assets/images/clients/.
  var CLIENT_LOGOS = [
    { name: "Everest", src: "./assets/images/clients/everest.png" },
    { name: "Shemaroo", src: "./assets/images/clients/shemaroo.png" },
    { name: "Gagangiri", src: "./assets/images/clients/gagangiri.png" },
    { name: "Gold's Gym", src: "./assets/images/clients/golds-gym.png" },
    { name: "Enom", src: "./assets/images/clients/enom.png" },
  ];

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
    // Repeat once so short logo sets still fill the rail
    CLIENT_LOGOS.concat(CLIENT_LOGOS).forEach(function (logo) {
      group.appendChild(buildLogoItem(logo));
    });
    return group;
  }

  function enhance() {
    var section = document.querySelector('[data-testid="clients-section"]');
    if (!section || section.querySelector(".clients-marquee")) return;

    var list = section.querySelector(".client-list");
    if (!list) return;

    var marquee = document.createElement("div");
    marquee.className = "clients-marquee";
    marquee.setAttribute("aria-label", "Client logos");

    var track = document.createElement("div");
    track.className = "clients-marquee-track";
    // Two identical groups make the translateX(-50%) loop seamless
    track.appendChild(buildGroup());
    track.appendChild(buildGroup());
    marquee.appendChild(track);

    list.replaceWith(marquee);
  }

  function boot() {
    enhance();
    var timer = null;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(enhance, 40);
    }).observe(document.getElementById("root"), { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
