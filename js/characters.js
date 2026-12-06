/* ============================================================
   Character pack — Bubu & Dudu inspired little bears.
   Every character is hand-built SVG, no external images needed.
   ============================================================ */
(function () {
  "use strict";

  let uid = 0;

  const SCHEMES = {
    pink: {
      fur: "#ffb2c8", light: "#ffd9e4", dark: "#ff8fb3",
      inner: "#ffe9f0", belly: "#fff7fa", blush: "#ff7fa5", ink: "#6d2f4a"
    },
    blue: {
      fur: "#b6c7fb", light: "#dce5ff", dark: "#9aadf7",
      inner: "#edf2ff", belly: "#f8faff", blush: "#8e9ff2", ink: "#444a87"
    },
    honey: {
      fur: "#f3c895", light: "#ffe5bd", dark: "#e3a96d",
      inner: "#ffefd9", belly: "#fffaf1", blush: "#ef9f8a", ink: "#70452e"
    }
  };

  const HEART = "M0 14 C-3 10 -20 1 -20 -11 C-20 -21 -8 -25 0 -15 C8 -25 20 -21 20 -11 C20 1 3 10 0 14 Z";
  const SPARK = "M0 -10 L2.6 -2.6 10 0 2.6 2.6 0 10 -2.6 2.6 -10 0 -2.6 -2.6 Z";

  function heart(x, y, scale, fill, delay, opacity) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g class="floaty" style="--fd:${delay || 0}s">
        <path d="${HEART}" fill="${fill}" opacity="${opacity == null ? 0.95 : opacity}"/>
      </g>
    </g>`;
  }

  function sparkle(x, y, scale, fill, delay) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g class="floaty" style="--fd:${delay || 0}s">
        <path d="${SPARK}" fill="${fill || "#ffc4d8"}" opacity=".95"/>
      </g>
    </g>`;
  }

  /* ---- face pieces ------------------------------------------------ */

  function faceMarkup(s, mood, tears) {
    const ink = s.ink;
    let parts = "";

    // soft muzzle
    parts += `<ellipse cx="120" cy="139" rx="30" ry="22" fill="${s.belly}" opacity=".96"/>`;

    // eyes
    if (mood === "happy" || mood === "kiss") {
      parts += `<path d="M86 113 Q96 103 106 113" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>`;
      parts += `<path d="M134 113 Q144 103 154 113" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>`;
    } else {
      parts += `<ellipse cx="95" cy="111" rx="8.5" ry="10" fill="#3c2233"/>
        <circle cx="98" cy="107" r="3.2" fill="#fff"/>
        <circle cx="92.4" cy="114.5" r="1.5" fill="#fff" opacity=".75"/>
        <ellipse cx="145" cy="111" rx="8.5" ry="10" fill="#3c2233"/>
        <circle cx="148" cy="107" r="3.2" fill="#fff"/>
        <circle cx="142.4" cy="114.5" r="1.5" fill="#fff" opacity=".75"/>`;
    }

    // blush
    parts += `<ellipse cx="79" cy="128" rx="12" ry="7" fill="${s.blush}" opacity=".38"/>`;
    parts += `<ellipse cx="161" cy="128" rx="12" ry="7" fill="${s.blush}" opacity=".38"/>`;

    // nose
    parts += `<path d="M114 130 Q120 125 126 130 Q124 137 120 138 Q116 137 114 130 Z" fill="${ink}" opacity=".82"/>`;

    // mouth
    if (mood === "happy") {
      parts += `<path d="M106 141 Q120 157 134 141" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>`;
      parts += `<path d="M113 149 Q120 154 127 149" fill="none" stroke="#ff8fb3" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`;
    } else if (mood === "kiss") {
      parts += `<path d="M115 143 Q120 137 125 143 Q120 150 115 143 Z" fill="#d94a76"/>`;
      parts += `<path d="M118 143 Q120 141 122 143" fill="none" stroke="#a92f57" stroke-width="1" stroke-linecap="round"/>`;
    } else if (mood === "sorry") {
      parts += `<path d="M112 149 Q120 143 128 149" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    } else if (mood === "cry") {
      parts += `<path d="M107 151 Q113 143 120 150 Q127 143 133 151" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>`;
    } else {
      parts += `<path d="M107 152 Q120 140 133 152" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    }

    // tears
    if (tears) {
      parts += `<g class="tear-group">
        <path class="tear" d="M89 121 c-3.8 7 -5.4 11.4 0 13.4 c5.4 -2 3.8 -6.4 0 -13.4 Z" fill="#9adcff" stroke="#73c7f2" stroke-width=".8"/>
        <path class="tear" d="M147 121 c-3.8 7 -5.4 11.4 0 13.4 c5.4 -2 3.8 -6.4 0 -13.4 Z" fill="#9adcff" stroke="#73c7f2" stroke-width=".8"/>
      </g>`;
    }

    // worried brows
    if (mood === "sad" || mood === "sorry" || mood === "cry") {
      parts += `<path d="M84 96 Q95 91 106 96" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".72"/>`;
      parts += `<path d="M156 96 Q145 91 134 96" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".72"/>`;
    }

    // little sweat drop for sorry
    if (mood === "sorry") {
      parts += `<path d="M176 92 c-4 7 -6 12 0 14 c6 -2 4 -7 0 -14 Z" fill="#9adcff" opacity=".9"/>`;
    }

    return parts;
  }

  /* ---- the bear ---------------------------------------------------- */

  function bear(options) {
    const o = options || {};
    const s = SCHEMES[o.color] || SCHEMES.pink;
    const p = "bf" + (++uid);
    const mood = o.mood || "happy";
    const pose = o.pose || "down";
    const cls = o.cls ? " " + o.cls : "";
    const flip = o.flip ? ` transform="scale(-1 1) translate(-240 0)"` : "";

    let heldHeart = "";
    let arms = "";

    if (pose === "heart") {
      heldHeart = `<g transform="translate(120 158) scale(1.6)">
        <path d="${HEART}" fill="url(#${p}h)" stroke="#fff" stroke-width="1.4"/>
        <path d="M-9 -12 q5 -4 8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
      </g>`;
      arms = `<ellipse cx="80" cy="154" rx="16" ry="29" fill="url(#${p}f)" transform="rotate(-42 80 154)"/>
        <ellipse cx="160" cy="154" rx="16" ry="29" fill="url(#${p}f)" transform="rotate(42 160 154)"/>
        <circle cx="93" cy="171" r="10.5" fill="${s.inner}"/>
        <circle cx="147" cy="171" r="10.5" fill="${s.inner}"/>`;
    } else if (pose === "together") {
      arms = `<ellipse cx="87" cy="159" rx="30" ry="14" fill="url(#${p}f)" transform="rotate(-16 87 159)"/>
        <ellipse cx="153" cy="159" rx="30" ry="14" fill="url(#${p}f)" transform="rotate(16 153 159)"/>
        <ellipse cx="106" cy="162" rx="12.5" ry="10.5" fill="${s.inner}"/>
        <ellipse cx="134" cy="162" rx="12.5" ry="10.5" fill="${s.inner}"/>`;
    } else if (pose === "hug") {
      arms = `<ellipse cx="34" cy="148" rx="15" ry="30" fill="url(#${p}f)" transform="rotate(52 34 148)"/>
        <ellipse cx="206" cy="148" rx="15" ry="30" fill="url(#${p}f)" transform="rotate(-52 206 148)"/>
        <circle cx="20" cy="172" r="11" fill="${s.inner}"/>
        <circle cx="220" cy="172" r="11" fill="${s.inner}"/>`;
    } else if (pose === "kiss") {
      arms = `<ellipse cx="48" cy="138" rx="15" ry="28" fill="url(#${p}f)" transform="rotate(20 48 138)"/>
        <ellipse cx="170" cy="122" rx="13" ry="27" fill="url(#${p}f)" transform="rotate(-34 170 122)"/>
        <circle cx="181" cy="105" r="11" fill="${s.inner}"/>`;
    } else {
      arms = `<ellipse cx="48" cy="138" rx="16" ry="29" fill="url(#${p}f)" transform="rotate(20 48 138)"/>
        <ellipse cx="192" cy="138" rx="16" ry="29" fill="url(#${p}f)" transform="rotate(-20 192 138)"/>`;
    }

    let face;
    if (mood === "cycle") {
      face = `<g class="exp exp-sad">${faceMarkup(s, "sad", true)}</g>
        <g class="exp exp-happy">${faceMarkup(s, "happy", false)}</g>`;
    } else {
      face = `<g class="exp">${faceMarkup(s, mood, o.tears)}</g>`;
    }

    let accessory = "";
    if (o.color === "pink") {
      accessory = `<g transform="translate(179 29) rotate(12)">
        <ellipse cx="-9" cy="0" rx="12" ry="8" fill="#ff7fa5" transform="rotate(-20 -9 0)"/>
        <ellipse cx="9" cy="0" rx="12" ry="8" fill="#ff7fa5" transform="rotate(20 9 0)"/>
        <circle cx="0" cy="0" r="5" fill="#ffd6e2"/>
      </g>`;
    } else if (o.color === "blue") {
      accessory = `<g transform="translate(58 27)">
        <circle cx="0" cy="-7" r="5" fill="#fff"/>
        <circle cx="6.6" cy="-2" r="5" fill="#fff"/>
        <circle cx="4" cy="5.6" r="5" fill="#fff"/>
        <circle cx="-4" cy="5.6" r="5" fill="#fff"/>
        <circle cx="-6.6" cy="-2" r="5" fill="#fff"/>
        <circle cx="0" cy="0" r="4" fill="#ffd66b"/>
      </g>`;
    }

    return `<g class="bear${cls}"${flip}>
      <defs>
        <radialGradient id="${p}f" cx="34%" cy="24%" r="86%">
          <stop offset="0" stop-color="${s.light}"/>
          <stop offset=".62" stop-color="${s.fur}"/>
          <stop offset="1" stop-color="${s.dark}"/>
        </radialGradient>
        <linearGradient id="${p}h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ff8fb3"/>
          <stop offset="1" stop-color="#df3f6b"/>
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="204" rx="70" ry="9" fill="rgba(120,70,100,.12)"/>
      <circle cx="58" cy="54" r="27" fill="url(#${p}f)"/>
      <circle cx="58" cy="54" r="14" fill="${s.inner}"/>
      <circle cx="182" cy="54" r="27" fill="url(#${p}f)"/>
      <circle cx="182" cy="54" r="14" fill="${s.inner}"/>
      <ellipse cx="120" cy="126" rx="76" ry="80" fill="url(#${p}f)"/>
      <ellipse cx="120" cy="149" rx="45" ry="42" fill="${s.belly}" opacity=".86"/>
      <ellipse cx="86" cy="194" rx="26" ry="15" fill="url(#${p}f)"/>
      <ellipse cx="154" cy="194" rx="26" ry="15" fill="url(#${p}f)"/>
      <path d="M78 192 q4 -5 9 0 M87 195 q4 -5 9 0" fill="none" stroke="${s.inner}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <path d="M146 192 q4 -5 9 0 M155 195 q4 -5 9 0" fill="none" stroke="${s.inner}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      ${arms}
      ${heldHeart}
      ${face}
      ${accessory}
    </g>`;
  }

  function wrap(inner, viewBox, extraClass) {
    return `<svg viewBox="${viewBox}" class="char-svg ${extraClass || ""}" role="img" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  /* ---- individual characters -------------------------------------- */

  function sorryScene() {
    return wrap(`
      <ellipse cx="338" cy="294" rx="238" ry="21" fill="rgba(160,95,130,.14)"/>
      <circle cx="330" cy="168" r="150" fill="#fff" opacity=".32"/>
      <g transform="translate(62 54) scale(.82)">${bear({ color: "pink", mood: "cycle", pose: "down", cls: "bubu" })}</g>
      <g transform="translate(362 46) scale(.86)">${bear({ color: "blue", mood: "cycle", pose: "down", cls: "dudu" })}</g>

      <g transform="translate(235 174)">
        <g class="sorry-board">
          <rect x="0" y="0" width="202" height="98" rx="20" fill="#fffaf3" stroke="#f4b9cd" stroke-width="4"/>
          <rect x="9" y="9" width="184" height="80" rx="13" fill="none" stroke="#ffe1ec" stroke-width="2" stroke-dasharray="6 7"/>
          <text x="101" y="53" text-anchor="middle" font-family="Quicksand, Trebuchet MS, sans-serif" font-size="35" font-weight="700" letter-spacing="5" fill="#df5683">SORRY</text>
          <path d="M101 81 C97 78 89 72 89 66 C89 61 95 59 101 65 C107 59 113 61 113 66 C113 72 105 78 101 81 Z" fill="#ff9db8"/>
          <text x="101" y="92" text-anchor="middle" font-family="Quicksand, Trebuchet MS, sans-serif" font-size="7.5" font-weight="600" letter-spacing="1.6" fill="#b98ba2">FROM MY WHOLE HEART</text>
        </g>
      </g>

      <circle cx="241" cy="188" r="11" fill="#ffe9f0" opacity=".95"/>
      <circle cx="431" cy="188" r="11" fill="#edf2ff" opacity=".95"/>
      ${heart(330, 78, 0.9, "#ff8fb3", 0.2)}
      ${heart(292, 58, 0.6, "#c6b4ff", 1.1)}
      ${heart(368, 48, 0.5, "#a9c9ff", 2)}
      ${sparkle(255, 40, 0.85, "#ffc4d8", 0.5)}
      ${sparkle(414, 84, 0.7, "#cdbcff", 1.4)}
      ${sparkle(222, 120, 0.55, "#a9d1ff", 2.2)}
      ${sparkle(456, 130, 0.5, "#ffc4d8", 0.9)}
    `, "0 0 680 320", "scene-svg");
  }

  function sadBear() {
    return wrap(`
      <ellipse cx="150" cy="233" rx="102" ry="13" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(30 12)">${bear({ color: "pink", mood: "sad", tears: true, pose: "down" })}</g>
      ${heart(268, 66, 0.5, "#ffb2c8", 0.4)}
      ${heart(38, 82, 0.36, "#c6b4ff", 1.4)}
      ${sparkle(264, 148, 0.75, "#ffc4d8", 0.7)}
      ${sparkle(32, 170, 0.6, "#a9d1ff", 1.8)}
    `, "0 0 300 250");
  }

  function sorryBear() {
    return wrap(`
      <ellipse cx="150" cy="233" rx="102" ry="13" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(30 12)">${bear({ color: "blue", mood: "sorry", pose: "together", tears: true })}</g>
      ${heart(272, 82, 0.45, "#b6c7fb", 0.6)}
      ${heart(28, 128, 0.32, "#ffb2c8", 1.7)}
      ${sparkle(278, 152, 0.65, "#cdbcff", 0.3)}
      ${sparkle(30, 60, 0.55, "#ffc4d8", 2.1)}
    `, "0 0 300 250");
  }

  function heartBear() {
    return wrap(`
      <ellipse cx="150" cy="233" rx="104" ry="13" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(30 12)">${bear({ color: "pink", mood: "happy", pose: "heart" })}</g>
      ${heart(266, 72, 0.55, "#ff8fb3", 0.4)}
      ${heart(34, 92, 0.38, "#c6b4ff", 1.5)}
      ${heart(258, 176, 0.28, "#ffc4d8", 2.4)}
      ${sparkle(272, 120, 0.7, "#ffc4d8", 1)}
      ${sparkle(24, 168, 0.55, "#a9d1ff", 2.2)}
    `, "0 0 300 250");
  }

  function kissBear() {
    return wrap(`
      <ellipse cx="150" cy="238" rx="104" ry="13" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(30 16)">${bear({ color: "honey", mood: "kiss", pose: "kiss" })}</g>
      <g transform="translate(236 92)"><g class="kiss-heart" style="--fd:0s;--kx:-10px;--ky:-30px">${heart(0, 0, 0.55, "#ff7da5", 0)}</g></g>
      <g transform="translate(264 132)"><g class="kiss-heart" style="--fd:.9s;--kx:12px;--ky:-30px">${heart(0, 0, 0.38, "#ffb2c8", 0)}</g></g>
      <g transform="translate(246 170)"><g class="kiss-heart" style="--fd:1.8s;--kx:16px;--ky:-32px">${heart(0, 0, 0.3, "#c6b4ff", 0)}</g></g>
      ${sparkle(276, 60, 0.7, "#ffc4d8", 0.5)}
      ${sparkle(210, 36, 0.5, "#a9d1ff", 1.6)}
    `, "0 0 300 260");
  }

  function happyBear() {
    return wrap(`
      <ellipse cx="150" cy="233" rx="102" ry="13" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(30 12)">${bear({ color: "blue", mood: "happy", pose: "down" })}</g>
      ${heart(268, 78, 0.48, "#b6c7fb", 0.6)}
      ${heart(30, 118, 0.34, "#ffb2c8", 1.8)}
      ${sparkle(276, 154, 0.65, "#cdbcff", 1.1)}
      ${sparkle(28, 60, 0.55, "#ffc4d8", 0.2)}
    `, "0 0 300 250");
  }

  function hugScene() {
    return wrap(`
      <ellipse cx="220" cy="292" rx="168" ry="17" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(58 52) scale(.8)">${bear({ color: "pink", mood: "happy", pose: "hug", cls: "hug-left" })}</g>
      <g transform="translate(168 64) scale(.76)">${bear({ color: "blue", mood: "happy", pose: "hug", cls: "hug-right" })}</g>
      <path d="M232 150 q44 -24 70 4" fill="none" stroke="#ffb2c8" stroke-width="20" stroke-linecap="round" opacity=".95"/>
      <circle cx="304" cy="158" r="10" fill="#ffe9f0"/>
      ${heart(220, 48, 0.78, "#ff8fb3", 0.3)}
      ${heart(268, 86, 0.48, "#ffc4d8", 1.2)}
      ${heart(174, 82, 0.4, "#c6b4ff", 2)}
      ${heart(290, 145, 0.28, "#a9c9ff", 0.8)}
      ${sparkle(170, 42, 0.7, "#ffc4d8", 1)}
      ${sparkle(316, 112, 0.6, "#cdbcff", 0.5)}
      ${sparkle(154, 130, 0.5, "#a9d1ff", 2.2)}
    `, "0 0 440 310");
  }

  function bigKissBear() {
    return wrap(`
      <ellipse cx="155" cy="238" rx="108" ry="14" fill="rgba(150,90,120,.12)"/>
      <g transform="translate(35 18)">${bear({ color: "honey", mood: "kiss", pose: "kiss" })}</g>
      <g transform="translate(228 104)"><g class="kiss-heart" style="--fd:.2s;--kx:-6px;--ky:-34px">${heart(0, 0, 0.5, "#ff7da5", 0)}</g></g>
      <g transform="translate(252 142)"><g class="kiss-heart" style="--fd:1.1s;--kx:14px;--ky:-36px">${heart(0, 0, 0.34, "#ffb2c8", 0)}</g></g>
      <g transform="translate(228 172)"><g class="kiss-heart" style="--fd:2s;--kx:-14px;--ky:-30px">${heart(0, 0, 0.26, "#c6b4ff", 0)}</g></g>
      ${sparkle(258, 76, 0.7, "#ffc4d8", 0.7)}
      ${sparkle(186, 48, 0.5, "#a9d1ff", 1.6)}
    `, "0 0 280 250");
  }

  const BUILDERS = {
    scene: sorryScene,
    sad: sadBear,
    sorry: sorryBear,
    heart: heartBear,
    kiss: kissBear,
    happy: happyBear,
    hug: hugScene,
    bearkiss: bigKissBear
  };

  window.CharacterPack = {
    get: function (name) {
      const builder = BUILDERS[name] || BUILDERS.happy;
      return builder();
    }
  };
})();
