(function () {
  "use strict";

  /* Project list: add a project here and link to project.html?id=<id> ----- */

  var PROJECTS = [
    {
      id: "nair-residence",
      name: "The Nair Residence",
      industry: "Residential",
      scope: "Interior design and bespoke furniture",
      location: "Bandra, Mumbai",
      images: ["living.jpg", "hero.jpg", "walnut.jpg", "craft.jpg", "studio.jpg", "project.jpg"],
    },
    {
      id: "monsoon-house",
      name: "Monsoon House",
      industry: "Residential",
      scope: "Architecture and interiors",
      location: "Alibaug",
      images: ["project.jpg", "living.jpg", "craft.jpg", "hero.jpg"],
    },
    {
      id: "grain-room",
      name: "The Grain Room",
      industry: "Furniture",
      scope: "Bespoke furniture collection",
      location: "Mumbai",
      images: ["walnut.jpg", "craft.jpg", "studio.jpg", "living.jpg"],
    },
    {
      id: "ecru-office",
      name: "Ecru Office",
      industry: "Commercial",
      scope: "Civil and interior",
      location: "Lower Parel, Mumbai",
      images: ["studio.jpg", "project.jpg", "hero.jpg", "walnut.jpg"],
    },
  ];

  var IMAGE_DIR = "images/photos/";

  /* Render ------------------------------------------------------------------ */

  var id = new URLSearchParams(location.search).get("id");
  var project = PROJECTS.find(function (p) {
    return p.id === id;
  });

  if (!project) {
    location.replace("projects.html");
    return;
  }

  document.title = project.name + " — DLS Interior";
  document.querySelectorAll("[data-field]").forEach(function (el) {
    el.textContent = project[el.dataset.field];
  });

  var gallery = document.querySelector(".project-gallery");
  project.images.forEach(function (file, i) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "project-photo reveal";
    button.style.setProperty("--delay", (i % 2) * 0.1 + "s");
    button.setAttribute("aria-label", "View image " + (i + 1) + " of " + project.images.length);

    var img = document.createElement("img");
    img.src = IMAGE_DIR + file;
    img.alt = project.name + " — image " + (i + 1);
    img.loading = i < 2 ? "eager" : "lazy";
    img.decoding = "async";

    button.appendChild(img);
    button.addEventListener("click", function () {
      openLightbox(i);
    });
    gallery.appendChild(button);
  });

  /* Lightbox ------------------------------------------------------------------ */

  var lightbox = document.querySelector(".lightbox");
  var lightboxImage = lightbox.querySelector(".lightbox-image");
  var current = 0;
  var lastFocus = null;

  function show(index) {
    var count = project.images.length;
    current = (index + count) % count;
    lightboxImage.src = IMAGE_DIR + project.images[current];
    lightboxImage.alt = project.name + " — image " + (current + 1);
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastFocus) lastFocus.focus();
  }

  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", function () {
    show(current - 1);
  });
  lightbox.querySelector(".lightbox-next").addEventListener("click", function () {
    show(current + 1);
  });
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
})();
