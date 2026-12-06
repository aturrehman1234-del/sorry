# A Little World of SORRY... Just for You ❤️🥺

A small, animated apology page built with plain HTML, CSS, and JavaScript. It needs no
build step, no package manager, and no internet connection (fonts fall back gracefully).

## Open it

Double-click `index.html`, or drag it into any modern browser.

If your browser is strict about local files, serve the folder instead:

```powershell
# from this folder, with Python installed
python -m http.server 8000
# then visit http://localhost:8000
```

## What's inside

```
index.html          all page content and the apology letter
css/styles.css      visuals, animations, responsive + reduced-motion styles
js/characters.js    the hand-drawn Bubu/Dudu-style SVG characters
js/script.js        hearts, envelope, letter, buttons, music, confetti, cursor
assets/memory.jpeg  the personal photo tucked inside the letter
```

## The photo

The letter shows `assets/memory.jpeg`. To use a different picture, replace that file
(keep the same name), or update the `src` on the `<img>` in `index.html`.

If the image is ever missing, the page shows a soft heart placeholder instead of a
broken image, so nothing looks unfinished.

## Music

Music is **off by default** and only starts when someone taps the music button in the
header. It is generated live with the Web Audio API, so there are no audio files to
download and nothing copyrighted to worry about.

## Notes

- Works on desktop and mobile; the custom heart cursor is desktop-only.
- Honours `prefers-reduced-motion` by calming animations and hiding the particle layers.
- All six floating hearts, the envelope, the letter, both answer buttons, and the
  celebration dialog are fully wired up.
- No tracking, no cookies, no external images. Google Fonts is the only optional
  network request; without it the site uses system fallbacks.

Made with love, not demands. 🫶
