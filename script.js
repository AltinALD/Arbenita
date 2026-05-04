/**
 * Altin & Arbenita — personal romantic site
 * Funksione: scroll reveal, data e sotme & countdown, modale, lojë, lightbox, zemra, muzikë
 */

(function () {
  "use strict";

  /* ---------- Konfigurim (ndrysho këtu nëse duhet) ---------- */
  /** Data për countdown (përvjetor / surprizë) */
  const SPECIAL_TARGET = new Date(2027, 4, 5, 0, 0, 0, 0); /* 05/05/2027 */

  /* ---------- Smooth scroll: butoni hero ---------- */
  const scrollDownBtn = document.getElementById("scrollDownBtn");
  const historia = document.getElementById("historia");

  if (scrollDownBtn && historia) {
    scrollDownBtn.addEventListener("click", function () {
      historia.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- Scroll animations: Intersection Observer ---------- */
  const revealElements = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion && revealElements.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Data e sotme & countdown ---------- */
  function formatTodaySq() {
    const now = new Date();
    return now.toLocaleDateString("sq-AL", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function stripTime(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function daysBetween(start, end) {
    const a = stripTime(start);
    const b = stripTime(end);
    return Math.floor((b - a) / 86400000);
  }

  function updateDates() {
    const todayEl = document.getElementById("todayDate");
    const countEl = document.getElementById("countdownAnniversary");

    if (todayEl) todayEl.textContent = formatTodaySq();

    if (countEl) {
      const now = stripTime(new Date());
      const target = stripTime(SPECIAL_TARGET);
      const diff = daysBetween(now, target);
      if (diff < 0) {
        countEl.textContent = "Kjo datë ka kaluar ❤️";
      } else if (diff === 0) {
        countEl.textContent = "Sot është dita!";
      } else {
        countEl.textContent = diff + " ditë";
      }
    }
  }

  updateDates();

  /* ---------- Modal i përgjithshëm ---------- */
  const modal = document.getElementById("modalGeneric");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  function openModal(title, htmlOrText) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlOrText;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target.dataset.closeModal !== undefined) closeModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    }
  });

  /* ---------- Butonat argëtues ---------- */
  document.getElementById("btnMosKliko")?.addEventListener("click", function () {
    openModal(
      "E dija...",
      "<p>Je kurioze, dhe kjo më pëlqen. ❤️</p><p>E dija që do klikoje — sepse zemra jote gjithmonë gjen rrugën te unë.</p>"
    );
  });

  document.getElementById("btnSekreti")?.addEventListener("click", function () {
    openModal("Sekreti ynë", '<p class="secret-phrase">Step by step.</p>');
  });

  /* "A më do?" — Po / Jo që ikën */
  const btnPo = document.getElementById("btnPo");
  const btnJo = document.getElementById("btnJo");
  const loveQuestion = document.getElementById("loveQuestion");

  btnPo?.addEventListener("click", function () {
    openModal("Dhe unë ty", "<p>E dija. Gjithmonë e dija. ❤️</p>");
  });

  function randomInRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function moveNoButton() {
    if (!btnJo || !loveQuestion) return;
    const wrap = loveQuestion.querySelector(".love-question__btns");
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const btnRect = btnJo.getBoundingClientRect();
    const maxX = rect.width - btnRect.width - 8;
    const maxY = rect.height - btnRect.height - 8;
    const x = randomInRange(4, Math.max(4, maxX));
    const y = randomInRange(4, Math.max(4, maxY));
    btnJo.style.position = "absolute";
    btnJo.style.left = x + "px";
    btnJo.style.top = y + "px";
  }

  btnJo?.addEventListener("mouseenter", moveNoButton);
  btnJo?.addEventListener("touchstart", function (e) {
    e.preventDefault();
    moveNoButton();
  }, { passive: false });

  /* Pozicion fillestar që “Jo” të mos mbulojë “Po” */
  moveNoButton();

  /* ---------- Loja: Gjej zemrën ---------- */
  const gameArea = document.getElementById("gameArea");
  const gameHeart = document.getElementById("gameHeart");
  const gameMessage = document.getElementById("gameMessage");
  const gameReset = document.getElementById("gameReset");
  let gameMoveTimer = null;
  let gameActive = true;

  function placeHeartRandom() {
    if (!gameArea || !gameHeart) return;
    const area = gameArea.getBoundingClientRect();
    const heart = gameHeart.getBoundingClientRect();
    const pad = 8;
    const maxX = Math.max(pad, area.width - heart.width - pad);
    const maxY = Math.max(pad, area.height - heart.height - pad);
    gameHeart.style.left = randomInRange(pad, maxX) + "px";
    gameHeart.style.top = randomInRange(pad, maxY) + "px";
  }

  function startGameMovement() {
    if (gameMoveTimer) clearInterval(gameMoveTimer);
    gameMoveTimer = setInterval(function () {
      if (gameActive) placeHeartRandom();
    }, 1400);
  }

  function stopGameMovement() {
    if (gameMoveTimer) {
      clearInterval(gameMoveTimer);
      gameMoveTimer = null;
    }
  }

  gameHeart?.addEventListener("click", function (e) {
    e.stopPropagation();
    if (!gameActive) return;
    gameActive = false;
    stopGameMovement();
    if (gameMessage) gameMessage.textContent = "Ti gjithmonë më gjen ❤️";
    if (gameHeart) {
      gameHeart.style.animation = "none";
      gameHeart.style.transform = "scale(1.3)";
    }
  });

  gameReset?.addEventListener("click", function () {
    gameActive = true;
    if (gameMessage) gameMessage.textContent = "";
    if (gameHeart) {
      gameHeart.style.animation = "";
      gameHeart.style.transform = "";
    }
    placeHeartRandom();
    startGameMovement();
  });

  if (gameArea && gameHeart) {
    gameHeart.style.position = "absolute";
    placeHeartRandom();
    startGameMovement();
    window.addEventListener("resize", function () {
      if (gameActive) placeHeartRandom();
    });
  }

  /* ---------- Galeri lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const gallery = document.getElementById("gallery");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Foto";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  gallery?.addEventListener("click", function (e) {
    const btn = e.target.closest(".gallery__item");
    if (!btn) return;
    const src = btn.dataset.src;
    const caption = btn.dataset.caption || "";
    if (src) openLightbox(src, caption);
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------- Zemra që fluturojnë (DOM) ---------- */
  const floatingRoot = document.getElementById("floatingHearts");
  const heartChars = ["❤", "💕", "✨"];

  function spawnFloatingHearts(count) {
    if (!floatingRoot) return;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "fh";
      span.textContent = heartChars[i % heartChars.length];
      span.style.left = Math.random() * 100 + "%";
      span.style.animationDuration = 12 + Math.random() * 10 + "s";
      span.style.animationDelay = Math.random() * 8 + "s";
      floatingRoot.appendChild(span);
    }
  }

  if (!prefersReducedMotion) spawnFloatingHearts(18);

  /* ---------- Cursor glow (mouse move) ---------- */
  const cursorGlow = document.getElementById("cursorGlow");
  if (cursorGlow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let raf = null;
    document.addEventListener(
      "mousemove",
      function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          cursorGlow.style.left = e.clientX + "px";
          cursorGlow.style.top = e.clientY + "px";
        });
      },
      { passive: true }
    );
  }

  /* ---------- Muzikë: toggle (skedari music.mp3 opsional) ---------- */
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");

  musicToggle?.addEventListener("click", function () {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.play().then(
        function () {
          musicToggle.setAttribute("aria-pressed", "true");
        },
        function () {
          openModal(
            "Muzika",
            "<p>Nuk u luaj dot. Sigurohu që ke vendosur <strong>music.mp3</strong> në të njëjtën dosje me faqen, ose provo përsëri pas një klikimi nga përdoruesi.</p>"
          );
        }
      );
    } else {
      bgMusic.pause();
      musicToggle.setAttribute("aria-pressed", "false");
    }
  });
})();
