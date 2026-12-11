(function () {
  // Decode photos while the browser is idle so reveal animations never wait on image decoding.
  var done = new WeakSet();
  var queue = [];
  var running = false;

  var idle =
    window.requestIdleCallback ||
    function (cb) {
      return setTimeout(function () {
        cb({ timeRemaining: function () { return 16; } });
      }, 120);
    };

  function collect() {
    var imgs = document.querySelectorAll("#root img");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (done.has(img)) continue;
      done.add(img);
      img.decoding = "async";
      queue.push(img);
    }
    pump();
  }

  function pump() {
    if (running || !queue.length) return;
    running = true;
    idle(function () {
      var img = queue.shift();
      var next = function () {
        running = false;
        pump();
      };
      if (!img || !img.decode) return next();
      var go = function () {
        img.decode().then(next, next);
      };
      if (img.complete) go();
      else {
        img.addEventListener("load", go, { once: true });
        img.addEventListener("error", next, { once: true });
      }
    }, { timeout: 1500 });
  }

  function start() {
    collect();
    var root = document.getElementById("root");
    if (root) new MutationObserver(collect).observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
