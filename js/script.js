/* ============================================================
   A Little World of SORRY — interactions
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Character SVGs are expensive to build, so build each one at most once.
  const charCache = new Map();
  const charSvg = (name) => {
    if (!window.CharacterPack) return "";
    if (!charCache.has(name)) charCache.set(name, window.CharacterPack.get(name));
    return charCache.get(name);
  };

  // The ambient canvas registers pause/resume handlers here.
  let skyControl = null;

  const haptic = (pattern) => {
    if (
      navigator.vibrate &&
      navigator.userActivation &&
      navigator.userActivation.isActive
    ) {
      navigator.vibrate(pattern);
    }
  };

  /* ------------------------------------------------------------
     1. inject the hand-drawn characters
     ------------------------------------------------------------ */
  $$("[data-char]").forEach((el) => {
    const name = el.getAttribute("data-char");
    el.innerHTML = charSvg(name);
  });

  /* ------------------------------------------------------------
     2. little wishes hidden in the floating hearts
     ------------------------------------------------------------ */
  const WISHES = [
    {
      heading: "I'm sorry for the words that landed wrong.",
      message:
        "I can't take back the sentences that hurt you, but I can stop defending them. You were never the problem — my timing, my tone, and my pride were. I'm working on all three.",
      sticker: "🥺",
      char: "sad"
    },
    {
      heading: "Your feelings were never too much.",
      message:
        "I'm sorry if I ever made you feel like you had to shrink your heart to be loved by me. You didn't. You deserve to be heard all the way through, even when it's inconvenient for me.",
      sticker: "💗",
      char: "sorry"
    },
    {
      heading: "I miss you in the little things.",
      message:
        "The song on the radio, the extra cup of coffee, the joke only you would laugh at. Your absence is loud in the softest places. I miss you — not to rush you, just to be honest.",
      sticker: "🧸",
      char: "heart"
    },
    {
      heading: "You deserve gentleness, not my excuses.",
      message:
        "I'm learning that love isn't just a feeling I have — it's a way I treat you. I want my actions to feel like a safe place for your heart. I'm sorry for the times they didn't.",
      sticker: "🌸",
      char: "hug"
    },
    {
      heading: "This time, watch my actions.",
      message:
        "I could write a thousand apologies, but I'd rather show you one quiet change at a time. I'm not asking you to believe my words today. I'm asking for the chance to earn them back.",
      sticker: "🌷",
      char: "kiss"
    },
    {
      heading: "No pressure. No timer. Just love.",
      message:
        "Forgiveness isn't something I get to demand, and your heart isn't a box I get to reopen on my schedule. I'll wait with an open hand, not a clenched one. Whatever you choose, I'll respect it.",
      sticker: "🫶",
      char: "happy"
    }
  ];

  const wishDialog = $("#wishDialog");
  const wishHeading = $("#wishHeading");
  const wishMessage = $("#wishMessage");
  const wishChar = $("#wishChar");
  const wishSticker = $("#wishSticker");
  const celebrateDialog = $("#celebrateDialog");
  const liveRegion = $("#liveRegion");
  const focusMemory = new WeakMap();
  const openedAt = new WeakMap();
  const openDialogs = () => [wishDialog, celebrateDialog].filter((d) => d && d.open);

  function syncModalState() {
    const dialogs = openDialogs();
    const busy = dialogs.length > 0;
    document.body.classList.toggle("modal-open", busy);
    if (skyControl) {
      if (busy) skyControl.pause();
      else skyControl.resume();
    }
    const heartCursor = $("#heartCursor");
    const sparkleLayer = $("#cursorSparkles");
    if (!heartCursor || !sparkleLayer || !document.body.classList.contains("has-cursor")) return;
    const host = dialogs.length ? dialogs[dialogs.length - 1] : document.body;
    if (heartCursor.parentElement !== host) {
      host.appendChild(heartCursor);
      host.appendChild(sparkleLayer);
    }
  }

  function openDialog(dialog) {
    if (!dialog) return false;
    if (dialog.open) return false;
    focusMemory.set(dialog, document.activeElement);
    openedAt.set(dialog, performance.now());
    dialog.showModal();
    syncModalState();
    return true;
  }

  function rememberFocus(dialog) {
    dialog.addEventListener("close", () => {
      syncModalState();
      const remaining = openDialogs();
      if (remaining.length) {
        remaining[remaining.length - 1].focus();
        return;
      }
      const previous = focusMemory.get(dialog);
      if (previous && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    });
  }

  function wireDialog(dialog) {
    if (!dialog) return;
    rememberFocus(dialog);
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      // A double-click on the opener can land on the fresh backdrop;
      // ignore those first few milliseconds so the dialog stays open.
      if (performance.now() - (openedAt.get(dialog) || 0) < 320) return;
      dialog.close();
    });
  }

  [wishDialog, celebrateDialog].forEach(wireDialog);
  $$("dialog [data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = btn.closest("dialog");
      if (dialog) dialog.close();
    });
  });

  $$(".wish-heart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wish = WISHES[Number(btn.dataset.wish)] || WISHES[0];
      wishHeading.textContent = wish.heading;
      wishMessage.textContent = wish.message;
      wishSticker.textContent = wish.sticker;
      wishChar.innerHTML = charSvg(wish.char);
      openDialog(wishDialog);
      haptic(8);
    });
  });

  /* ------------------------------------------------------------
     3. custom heart cursor + sparkling trail (desktop only)
     ------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    document.body.classList.add("has-cursor");
    const cursor = $("#heartCursor");
    const sparkleLayer = $("#cursorSparkles");
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let visible = false;
    let lastSpark = 0;
    let lastX = targetX;
    let lastY = targetY;
    let activeSparks = 0;
    let curRaf = 0;
    const sparkColors = ["#ff6f9c", "#ff9db8", "#c6b4ff", "#a9c9ff", "#ffb2c8"];

    function makeSparkle(x, y) {
      if (activeSparks > 16) return;
      const el = document.createElement("span");
      el.className = "sparkle";
      const size = rand(8, 16);
      el.textContent = Math.random() < 0.62 ? "♥" : "✦";
      el.style.setProperty("--s", size + "px");
      el.style.setProperty("--c", pick(sparkColors));
      el.style.setProperty("--x", x + rand(-7, 7) + "px");
      el.style.setProperty("--y", y + rand(-7, 7) + "px");
      el.style.setProperty("--dx", rand(-20, 20) + "px");
      el.style.setProperty("--dy", rand(-34, -12) + "px");
      sparkleLayer.appendChild(el);
      activeSparks += 1;
      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        el.remove();
        activeSparks -= 1;
      };
      el.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 1100);
    }

    document.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        if (!visible) {
          visible = true;
          curX = targetX;
          curY = targetY;
          cursor.classList.add("is-on");
        }
        kickCursor();
        const now = performance.now();
        if (
          now - lastSpark > 52 &&
          Math.hypot(targetX - lastX, targetY - lastY) > 9
        ) {
          makeSparkle(targetX, targetY);
          lastSpark = now;
          lastX = targetX;
          lastY = targetY;
        }
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerover",
      (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        cursor.classList.toggle(
          "is-hovering",
          Boolean(target.closest("a, button, [role='button'], .envelope, .wish-heart"))
        );
      },
      { passive: true }
    );

    document.documentElement.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-on");
      visible = false;
      if (curRaf) {
        window.cancelAnimationFrame(curRaf);
        curRaf = 0;
      }
    });

    // Only run the follow loop while the pointer is actually moving.
    function kickCursor() {
      if (!curRaf) curRaf = window.requestAnimationFrame(cursorLoop);
    }

    function cursorLoop() {
      curRaf = 0;
      curX += (targetX - curX) * 0.38;
      curY += (targetY - curY) * 0.38;
      cursor.style.transform = `translate3d(${curX - 17}px, ${curY - 17}px, 0)`;
      if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
        curRaf = window.requestAnimationFrame(cursorLoop);
      } else {
        curX = targetX;
        curY = targetY;
        cursor.style.transform = `translate3d(${curX - 17}px, ${curY - 17}px, 0)`;
      }
    }
  }

  /* ------------------------------------------------------------
     4. dreamy canvas: rose petals, hearts and tiny stars
     ------------------------------------------------------------ */
  (function sky() {
    const canvas = $("#sky");
    if (!canvas || reduceMotion) {
      if (canvas) canvas.style.display = "none";
      return;
    }
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;

    const petalColors = ["#ffbcd5", "#ffd3e2", "#e6d8ff", "#cfe2ff", "#ffe4ee", "#d9ccff"];
    const heartColors = ["#ff9dbd", "#ffb7cf", "#cdbaff", "#b5d3ff", "#ffc4d8"];
    const starColors = ["#ffffff", "#ffe4f0", "#e7ddff", "#dceaff"];
    const TAU = Math.PI * 2;
    // Petals drift slowly; 30fps looks identical and halves compositor work.
    const FRAME_MS = 1000 / 30;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let items = [];
    let rafId = null;
    let running = false;
    let visible = !document.hidden;
    let modalPaused = false;
    let lastDraw = 0;

    function spriteCanvas(w, h) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(w * dpr));
      c.height = Math.max(1, Math.ceil(h * dpr));
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      return { c, g };
    }

    // Each particle shape is rendered once into a tiny offscreen sprite,
    // then stamped with drawImage instead of rebuilding bezier paths per frame.
    function makePetal(size, color) {
      const s = size;
      const w = s * 2.1;
      const h = s * 2.5;
      const { c, g } = spriteCanvas(w, h);
      g.translate(w / 2, h / 2);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(s * 0.85, -s * 0.55, s * 0.7, s * 0.75, 0, s * 1.1);
      g.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.85, -s * 0.55, 0, 0);
      g.fill();
      g.globalAlpha = 0.45;
      g.strokeStyle = "#ffffff";
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(0, s * 0.15);
      g.quadraticCurveTo(s * 0.2, s * 0.5, 0, s * 0.9);
      g.stroke();
      return { c, w, h };
    }

    function makeHeart(size, color) {
      const s = size;
      const w = s * 2.2;
      const h = s * 2.2;
      const { c, g } = spriteCanvas(w, h);
      g.translate(w / 2, h / 2);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, s * 0.5);
      g.bezierCurveTo(-s * 0.95, -s * 0.12, -s * 0.55, -s * 0.82, 0, -s * 0.3);
      g.bezierCurveTo(s * 0.55, -s * 0.82, s * 0.95, -s * 0.12, 0, s * 0.5);
      g.fill();
      g.globalAlpha = 0.5;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(-s * 0.24, -s * 0.24, s * 0.12, s * 0.18, -0.6, 0, TAU);
      g.fill();
      return { c, w, h };
    }

    function makeStar(size, color) {
      const s = size;
      const w = s * 6.6;
      const h = s * 6.6;
      const { c, g } = spriteCanvas(w, h);
      g.translate(w / 2, h / 2);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, -s * 3);
      g.quadraticCurveTo(0, 0, s * 3, 0);
      g.quadraticCurveTo(0, 0, 0, s * 3);
      g.quadraticCurveTo(0, 0, -s * 3, 0);
      g.quadraticCurveTo(0, 0, 0, -s * 3);
      g.fill();
      return { c, w, h };
    }

    function makeItem(type) {
      const mobile = width < 640;
      const base = {
        type,
        baseX: rand(-20, width + 20),
        x: 0,
        y: rand(-height, height),
        phase: rand(0, TAU),
        sway: rand(12, 46),
        alpha: rand(0.32, 0.82),
        size: 0,
        speed: 0,
        rot: rand(0, TAU),
        rotSpeed: rand(-0.45, 0.45),
        sprite: null
      };
      if (type === "petal") {
        base.size = rand(6, 13) * (mobile ? 0.85 : 1);
        base.speed = rand(13, 28);
        base.sprite = makePetal(base.size, pick(petalColors));
      } else if (type === "heart") {
        base.size = rand(7, 14) * (mobile ? 0.85 : 1);
        base.speed = rand(10, 22);
        base.alpha = rand(0.25, 0.6);
        base.sprite = makeHeart(base.size, pick(heartColors));
      } else {
        base.size = rand(1.4, 3.4);
        base.speed = 0;
        base.y = rand(0, height);
        base.baseX = rand(0, width);
        base.alpha = rand(0.3, 0.9);
        base.rot = 0;
        base.rotSpeed = 0;
        base.sprite = makeStar(base.size, pick(starColors));
      }
      base.x = base.baseX;
      return base;
    }

    function build() {
      const mobile = width < 640;
      const petalCount = mobile ? 8 : 15;
      const heartCount = mobile ? 5 : 9;
      const starCount = mobile ? 10 : 18;
      items = [];
      for (let i = 0; i < petalCount; i += 1) items.push(makeItem("petal"));
      for (let i = 0; i < heartCount; i += 1) items.push(makeItem("heart"));
      for (let i = 0; i < starCount; i += 1) items.push(makeItem("star"));
    }

    function resize() {
      const prevWidth = width;
      width = window.innerWidth;
      height = window.innerHeight;
      const mobile = width < 640;
      // Cap pixel density: 1.5x on phones saves ~44% pixels with no visible loss here.
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Mobile browser bars change only the height on scroll; keep the
      // existing sprites instead of rebuilding them every time.
      if (!items.length || Math.abs(width - prevWidth) > 1) build();
    }

    function frame(time) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      const elapsed = time - lastDraw;
      if (elapsed < FRAME_MS - 1) return;
      const dt = Math.min(0.05, elapsed / 1000 || 0.016);
      lastDraw = time;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.type !== "star") {
          item.y += item.speed * dt;
          item.rot += item.rotSpeed * dt;
          item.x = item.baseX + Math.sin(time * 0.00055 + item.phase) * item.sway;
          if (item.y > height + 30) {
            item.y = rand(-140, -20);
            item.baseX = rand(-20, width + 20);
            item.x = item.baseX;
          }
          if (item.x < -40) item.baseX = width + 20;
          if (item.x > width + 40) item.baseX = -20;
        }

        const sprite = item.sprite;
        ctx.save();
        ctx.translate(item.x, item.y);
        if (item.type !== "star") ctx.rotate(item.rot);
        ctx.globalAlpha = item.alpha;
        if (item.type === "star") {
          const pulse = 0.5 + 0.5 * Math.sin(time * 0.002 + item.phase);
          ctx.globalAlpha = item.alpha * (0.4 + pulse * 0.6);
        }
        ctx.drawImage(sprite.c, -sprite.w / 2, -sprite.h / 2, sprite.w, sprite.h);
        ctx.restore();
      }
    }

    function start() {
      if (running || !visible || modalPaused) return;
      running = true;
      lastDraw = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    let resizeTimer = 0;
    window.addEventListener(
      "resize",
      () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 250);
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;
      if (visible) start();
      else stop();
    });

    skyControl = {
      pause() {
        modalPaused = true;
        stop();
      },
      resume() {
        modalPaused = false;
        if (visible) start();
      }
    };

    resize();
    start();
  })();

  /* ------------------------------------------------------------
     5. gentle scroll reveals
     ------------------------------------------------------------ */
  (function reveals() {
    const nodes = $$(".reveal");
    if (!nodes.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.classList.add("in-view"));
      return;
    }
    $$(".hero .reveal").forEach((el, i) => {
      el.style.transitionDelay = i * 90 + "ms";
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    nodes.forEach((el) => observer.observe(el));
  })();

  /* ------------------------------------------------------------
     5b. freeze decorative animations that are off-screen.
         They resume the moment they scroll back into view, so the
         design looks identical while far fewer layers animate.
     ------------------------------------------------------------ */
  (function pauseOffscreen() {
    if (!("IntersectionObserver" in window)) return;
    const blocks = $$(".hero, .section, .site-foot");
    if (!blocks.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
        });
      },
      { rootMargin: "200px 0px 200px 0px" }
    );
    blocks.forEach((el) => observer.observe(el));
  })();

  /* ------------------------------------------------------------
     6. the envelope and the letter
     ------------------------------------------------------------ */
  const envelope = $("#envelope");
  const letterPanel = $("#letterPanel");
  if (envelope && letterPanel) {
    let isOpen = false;
    envelope.addEventListener("click", () => {
      isOpen = !isOpen;
      envelope.classList.toggle("open", isOpen);
      envelope.setAttribute("aria-expanded", String(isOpen));
      letterPanel.classList.toggle("open", isOpen);
      letterPanel.setAttribute("aria-hidden", String(!isOpen));
      if (isOpen) {
        liveRegion.textContent = "The letter is open.";
        window.setTimeout(() => {
          letterPanel.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "nearest"
          });
        }, 420);
      } else {
        liveRegion.textContent = "The letter is closed.";
        envelope.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "center"
        });
      }
      haptic(6);
    });
  }

  /* ------------------------------------------------------------
     7. answer buttons: forgiveness & time
     ------------------------------------------------------------ */
  const forgiveBtn = $("#forgiveBtn");
  const timeBtn = $("#timeBtn");
  const timePanel = $("#timePanel");
  const timeClose = $("#timeClose");

  if (timeBtn && timePanel) {
    timeBtn.addEventListener("click", () => {
      timePanel.hidden = false;
      timeBtn.setAttribute("aria-expanded", "true");
      liveRegion.textContent = "Take all the time you need. Your feelings matter.";
      window.setTimeout(() => {
        timePanel.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "nearest"
        });
      }, 60);
    });
  }
  if (timeClose && timePanel) {
    timeClose.addEventListener("click", () => {
      timePanel.hidden = true;
      if (timeBtn) {
        timeBtn.setAttribute("aria-expanded", "false");
        timeBtn.focus({ preventScroll: true });
      }
      liveRegion.textContent = "Thank you for telling me how you feel.";
    });
  }

  /* ------------------------------------------------------------
     8. celebration: hearts, confetti and a grateful little bear
     ------------------------------------------------------------ */
  const fxLayer = $("#fxLayer");
  const fxColors = ["#ff6f9c", "#ff9db8", "#ffc4d8", "#c6b4ff", "#a9c9ff", "#ffe08a", "#ffffff"];

  function addEffect(el, life) {
    if (!fxLayer) return;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      el.remove();
    };
    el.addEventListener("animationend", cleanup, { once: true });
    window.setTimeout(cleanup, life);
    fxLayer.appendChild(el);
  }

  function burstHearts(x, y) {
    if (reduceMotion) return;
    const mobile = window.innerWidth < 640;
    const heartCount = mobile ? 14 : 24;
    const confettiCount = mobile ? 16 : 28;

    for (let i = 0; i < heartCount; i += 1) {
      const el = document.createElement("span");
      el.className = "fx-heart";
      el.textContent = Math.random() < 0.3 ? "❤" : "♥";
      const angle = rand(0, Math.PI * 2);
      const distance = rand(60, mobile ? 200 : 300);
      el.style.setProperty("--x", x + "px");
      el.style.setProperty("--y", y + "px");
      el.style.setProperty("--dx", Math.cos(angle) * distance + "px");
      el.style.setProperty("--dy", Math.sin(angle) * distance - rand(50, 170) + "px");
      el.style.setProperty("--size", rand(13, 30) + "px");
      el.style.setProperty("--color", pick(fxColors));
      el.style.setProperty("--dur", rand(1.3, 2.3) + "s");
      el.style.setProperty("--delay", rand(0, 0.22) + "s");
      el.style.setProperty("--rot", rand(-120, 120) + "deg");
      el.style.setProperty("--scale", rand(0.8, 1.5));
      addEffect(el, 3200);
    }

    for (let i = 0; i < confettiCount; i += 1) {
      const el = document.createElement("span");
      el.className = "fx-confetti";
      const angle = rand(-Math.PI * 0.9, -Math.PI * 0.1);
      const distance = rand(80, mobile ? 230 : 340);
      el.style.setProperty("--x", x + "px");
      el.style.setProperty("--y", y + "px");
      el.style.setProperty("--dx", Math.cos(angle) * distance + "px");
      el.style.setProperty("--dy", Math.sin(angle) * distance + rand(60, 200) + "px");
      el.style.setProperty("--w", rand(5, 10) + "px");
      el.style.setProperty("--h", rand(7, 14) + "px");
      el.style.setProperty("--color", pick(fxColors));
      el.style.setProperty("--dur", rand(1.6, 2.6) + "s");
      el.style.setProperty("--delay", rand(0, 0.16) + "s");
      el.style.setProperty("--rot", rand(240, 900) + "deg");
      addEffect(el, 3400);
    }
  }

  if (forgiveBtn) {
    forgiveBtn.addEventListener("click", () => {
      if (!openDialog(celebrateDialog)) return;
      const rect = forgiveBtn.getBoundingClientRect();
      const originX = Math.min(Math.max(rect.left + rect.width / 2, 44), window.innerWidth - 44);
      const originY = Math.min(Math.max(rect.top + rect.height / 2, 90), window.innerHeight - 90);
      burstHearts(originX, originY);
      liveRegion.textContent =
        "Thank you for giving my heart a home. I promise to keep trying, gently.";
      haptic([12, 40, 18]);
    });
  }

  /* ------------------------------------------------------------
     9. soft romantic instrumental — off until you ask for it
     ------------------------------------------------------------ */
  (function music() {
    const button = $("#musicBtn");
    const label = $("#musicLabel");
    if (!button || !label) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      button.disabled = true;
      label.textContent = "Music unavailable";
      return;
    }

    const chords = [
      [60, 64, 67, 71], // Cmaj7
      [59, 62, 67, 71], // G/B
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64]  // Fmaj7
    ];
    const pattern = [0, 2, 1, 3, 2, 1, 3, 2];

    let ctx = null;
    let master = null;
    let delaySend = null;
    let timer = null;
    let playing = false;
    let step = 0;
    let chordIndex = 0;
    let nextNoteTime = 0;

    function ensureAudio() {
      if (ctx) return;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.26;
      const wet = ctx.createGain();
      wet.gain.value = 0.2;
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 2400;

      delaySend = ctx.createGain();
      delaySend.gain.value = 0.35;
      delaySend.connect(delay);
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      tone.connect(wet);
      wet.connect(master);
    }

    function playNote(midi, when, duration, velocity) {
      if (!ctx || !master) return;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const gain = ctx.createGain();
      const shimmerGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, when);
      shimmer.type = "triangle";
      shimmer.frequency.setValueAtTime(freq * 2.002, when);
      shimmerGain.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity), when + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(master);
      if (delaySend) gain.connect(delaySend);

      osc.start(when);
      shimmer.start(when);
      osc.stop(when + duration + 0.08);
      shimmer.stop(when + duration + 0.08);
    }

    function playPad(chord, when, duration) {
      if (!ctx || !master) return;
      for (let i = 0; i < 3; i += 1) {
        const freq = 440 * Math.pow(2, (chord[i] - 12 - 69) / 12);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, when);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(0.018, when + 1.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
        osc.connect(gain);
        gain.connect(master);
        osc.start(when);
        osc.stop(when + duration + 0.1);
      }
    }

    function schedule() {
      if (!playing || !ctx) return;
      while (nextNoteTime < ctx.currentTime + 0.7) {
        const chord = chords[chordIndex];
        if (step % 8 === 0) {
          playPad(chord, nextNoteTime, 3.7);
          playNote(chord[0] - 24, nextNoteTime, 2.8, 0.03);
        }
        const degree = pattern[step % 8];
        let note = chord[degree];
        if (step % 16 === 6) note += 12;
        playNote(note, nextNoteTime, 1.6, 0.052);
        nextNoteTime += 0.43;
        step += 1;
        if (step % 8 === 0) chordIndex = (chordIndex + 1) % chords.length;
      }
    }

    function updateUI() {
      button.setAttribute("aria-pressed", String(playing));
      label.textContent = playing ? "Pause the song" : "Play a soft song";
      button.title = playing
        ? "Pause the soft instrumental music"
        : "Soft instrumental music is off by default";
    }

    async function startMusic() {
      ensureAudio();
      try {
        if (ctx.state === "suspended") await ctx.resume();
      } catch (err) {
        /* resume can be blocked; the next click will try again */
      }
      playing = true;
      step = 0;
      chordIndex = 0;
      nextNoteTime = ctx.currentTime + 0.12;
      if (master) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 0.9);
      }
      schedule();
      timer = window.setInterval(schedule, 220);
      updateUI();
    }

    function stopMusic() {
      playing = false;
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.55);
      }
      updateUI();
    }

    button.addEventListener("click", () => {
      if (playing) {
        stopMusic();
        return;
      }
      startMusic().catch(() => {
        playing = false;
        if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
        button.disabled = true;
        label.textContent = "Music unavailable";
      });
    });

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden && playing) {
        if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
        if (ctx.state === "running") ctx.suspend().catch(() => {});
      } else if (!document.hidden && playing) {
        ctx.resume()
          .then(() => {
            if (!timer) {
              nextNoteTime = ctx.currentTime + 0.15;
              schedule();
              timer = window.setInterval(schedule, 220);
            }
          })
          .catch(() => {});
      }
    });
  })();

  /* ------------------------------------------------------------
     10. tiny graceful things
     ------------------------------------------------------------ */
  // Keep the live region nice and quiet for screen readers on load.
  window.setTimeout(() => {
    if (liveRegion) liveRegion.textContent = "";
  }, 2000);
})();
