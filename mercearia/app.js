(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var coarse = window.matchMedia("(pointer: coarse)");

  function reduced() {
    return reduce.matches;
  }

  function setReducedClass() {
    document.documentElement.classList.toggle("reduce-motion", reduced());
  }
  setReducedClass();
  if (reduce.addEventListener) reduce.addEventListener("change", setReducedClass);

  var loops = Array.prototype.slice.call(document.querySelectorAll("[data-loop]"));

  function loadLoop(video) {
    var source = video.querySelector("source[data-src]");
    if (source && !source.getAttribute("src")) {
      source.setAttribute("src", source.getAttribute("data-src"));
      video.load();
    }
  }

  function playLoop(video) {
    if (reduced()) {
      video.pause();
      return;
    }
    loadLoop(video);
    var play = video.play();
    if (play && play.catch) play.catch(function () {});
  }

  function pauseLoop(video) {
    video.pause();
  }

  if ("IntersectionObserver" in window) {
    var videoIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio > 0.35) playLoop(video);
        else pauseLoop(video);
      });
    }, { threshold: [0, 0.35, 0.7] });
    loops.forEach(function (video) { videoIo.observe(video); });
  } else {
    loops.forEach(playLoop);
  }

  if (reduce.addEventListener) {
    reduce.addEventListener("change", function () {
      loops.forEach(function (video) {
        if (reduced()) pauseLoop(video);
      });
    });
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!reduced() && "IntersectionObserver" in window) {
    reveals.forEach(function (el) { el.classList.add("pre-reveal"); });
    var revealIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add("is-in");
          revealIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    reveals.forEach(function (el) { revealIo.observe(el); });
    function revealPassed() {
      reveals.forEach(function (el) {
        if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-in");
          revealIo.unobserve(el);
        }
      });
    }
    window.addEventListener("scroll", revealPassed, { passive: true });
    window.addEventListener("hashchange", revealPassed);
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  var heroMedia = document.querySelector("[data-parallax]");
  var ticking = false;
  function onScroll() {
    if (ticking || reduced() || !heroMedia) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, 520);
      heroMedia.style.transform = "translate3d(0," + (y * 0.18) + "px,0) scale(1.08)";
      ticking = false;
    });
  }
  if (heroMedia) {
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-tilt]"));
  cards.forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      if (reduced() || coarse.matches) return;
      var box = card.getBoundingClientRect();
      var x = (event.clientX - box.left) / box.width;
      var y = (event.clientY - box.top) / box.height;
      var rx = ((0.5 - y) * 8).toFixed(2);
      var ry = ((x - 0.5) * 10).toFixed(2);
      card.style.setProperty("--rx", rx + "deg");
      card.style.setProperty("--ry", ry + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  var form = document.getElementById("cabaz-form");
  if (form) {
    var status = form.querySelector("[data-status]");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var cabaz = form.cabaz.value;
      var nome = (form.nome.value || "").trim();
      var nota = (form.nota.value || "").trim();
      var en = document.documentElement.lang === "en";
      var labels = {
        guadiana: en ? "Guadiana basket" : "Cabaz Guadiana",
        mesa: en ? "Table basket" : "Cabaz de mesa",
        festa: en ? "Celebration basket" : "Cabaz de festa"
      };
      var chosen = labels[cabaz] || cabaz;
      var text = en
        ? "Hello, Mercearia do Guadiana. I would like to order the " + chosen + (nome ? ". Name: " + nome : "") + (nota ? ". Note: " + nota : "") + "."
        : "Olá, Mercearia do Guadiana. Queria encomendar o " + chosen + (nome ? ". Nome: " + nome : "") + (nota ? ". Nota: " + nota : "") + ".";
      var url = "https://wa.me/351900000000?text=" + encodeURIComponent(text);
      if (status) {
        status.textContent = en
          ? "Demo only: WhatsApp opens with a sample order. The number is fictional and nobody will reply."
          : "Só demonstração: o WhatsApp abre com um pedido de exemplo. O número é fictício e ninguém vai responder.";
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
})();
