(function () {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu-principal");
  function menuLabel(isOpen) {
    var en = document.documentElement.lang === "en";
    if (isOpen) return en ? "Close menu" : "Fechar menu";
    return en ? "Open menu" : "Abrir menu";
  }
  function setMenu(isOpen) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    toggle.setAttribute("aria-label", menuLabel(isOpen));
    nav.classList.toggle("is-open", isOpen);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (btn) {
      btn.addEventListener("click", function () {
        window.setTimeout(function () {
          setMenu(toggle.getAttribute("aria-expanded") === "true");
        }, 0);
      });
    });
  }

  function loadVideo(video) {
    if (!video || video.dataset.loaded === "1") return;
    var src = video.getAttribute("data-src");
    if (!src) return;
    video.src = src;
    video.dataset.loaded = "1";
  }

  function playVideo(video, host) {
    if (reduce || !video) return;
    loadVideo(video);
    var play = video.play();
    if (play && play.then) {
      play.then(function () {
        if (host) host.classList.add("is-playing");
      }).catch(function () {});
    } else if (host) {
      host.classList.add("is-playing");
    }
  }

  function pauseVideo(video, host) {
    if (!video) return;
    video.pause();
    if (host) host.classList.remove("is-playing");
  }

  var hero = document.querySelector(".hero");
  var heroVideo = document.querySelector(".hero-video");
  if (heroVideo && !reduce) {
    playVideo(heroVideo, hero);
  }

  var lazyVideos = Array.prototype.slice.call(document.querySelectorAll("video[data-src]")).filter(function (video) {
    return video !== heroVideo;
  });

  if ("IntersectionObserver" in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        var host = video.closest(".local-shot, .cta-film, .hero");
        if (entry.isIntersecting) playVideo(video, host);
        else pauseVideo(video, host);
      });
    }, { threshold: 0.35 });
    lazyVideos.forEach(function (video) { videoObserver.observe(video); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 12% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) {
      if (reduce) el.classList.add("is-in");
      else revealObserver.observe(el);
    });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) {
      el.classList.add("is-in");
    });
  }

  if (!reduce && finePointer) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;
        var rx = (0.5 - y) * 7;
        var ry = (x - 0.5) * 9;
        card.style.transform = "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });

    var still = document.querySelector("[data-parallax]");
    if (still) {
      window.addEventListener("scroll", function () {
        var y = Math.min(window.scrollY, 420);
        still.style.transform = "rotate(1.4deg) translateY(" + (y * 0.08).toFixed(1) + "px)";
      }, { passive: true });
    }
  }
})();
