# I'm Sorry ♥ (an interactive apology card)

A small, mobile-first website you send to someone to say sorry. It's a six-step story on one paper card:

1. **Scratch card**: scratch it to reveal *"I'm Sorry, my love ♥"*, or tap "Reveal it for me".
2. **Hey Cutiepie**: a sad little cat asks to talk.
3. **The confession**: a sad bunny, with the text appearing one word at a time.
4. **Little things**: three notes that flip open when tapped.
5. **From my heart…**: *Forgive* grows and *Not yet* shrinks with every "Not yet".
6. **The letter**: a torn-paper letter writes itself while hearts float up.

All illustrations are original inline SVG and every sound is synthesised with the Web Audio API, so there are no image or audio files.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Tests:

```bash
npm test                         # unit tests (Vitest)
npx playwright install chromium  # once
npm run test:e2e                 # end-to-end tests; saves screenshots to screenshots/
npm run lint
```

## Customise it

All the text lives in **`src/config/story.ts`**: the names, every screen's copy, the three notes, the "Not yet" messages and labels, the letter, the colours and whether sound starts on.

```ts
export const story = {
  to: 'Cutiepie',  // their nickname
  from: 'Me',      // your name, signs the letter
  ...
}
```

Any text can include `{to}` or `{from}`. Both are filled in everywhere.

**Background music:** `musicSrc` points to `public/audio/love-story.mp3`, which loops quietly once the visitor first taps. You can drop in any other audio file and change the path, adjust the volume with `musicVolume`, or set `musicSrc: null` to use the built-in synthesized music-box lullaby instead.

### Names from the link

You can override the names in the URL without rebuilding:

```
https://your-site.vercel.app/?to=Ayesha&from=Ali
```

This makes it *"Hey Ayesha"* and the letter is signed *"— Ali"*. Names are capped at 40 characters.

## Share it (deploy)

The build is a plain static folder (`dist/`), so it works on any static host.

### Vercel
1. Push the project to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo. Vercel detects Vite automatically (build `npm run build`, output `dist`).
3. Deploy, then send the link, with `?to=…&from=…` if you like.

Or from the terminal: `npx vercel --prod`.

### Netlify
1. Go to [app.netlify.com/start](https://app.netlify.com/start) and import the repo.
2. Set the build command to `npm run build` and the publish directory to `dist`.

Or drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

### GitHub Pages
The default `base` is `./` (relative paths), which already works on Pages. To set an absolute base for `https://<user>.github.io/<repo>/`, use:

```bash
BASE_PATH=/<repo>/ npm run build
npx gh-pages -d dist
```

Or use the "GitHub Actions → Static HTML" workflow with `dist` as the artifact path.

## Under the hood

- **Stack:** React 19 + TypeScript + Vite, Tailwind v4, Framer Motion, canvas-confetti, self-hosted fonts (Dancing Script, Quicksand, Caveat).
- **Flow:** a `useReducer` state machine in `src/state.ts`: `scratch → hey → hurt → littleThings → forgive → letter`, and `replay` goes back to the start.
- **Scratch card:** strokes are drawn into an offscreen mask, and the visible layer is the gradient plus twinkles minus the mask. Coverage is sampled on a 64×24 grid every 150 ms, and the card reveals itself at 55%.
- **Sound:** the sound effects (a pop, a chime, scratch noise from band-passed white noise and a happy arpeggio) are synthesized. The background music is the MP3 in `public/audio/`, with a synthesized music-box lullaby as the fallback. Sound starts only after the first tap, and the 🔈/🔇 toggle is remembered in `localStorage`.
- **Accessibility:** works by keyboard, has visible focus rings, uses `aria-live` for text that changes, keeps touch targets at least 44 px, and respects `prefers-reduced-motion` (no parallax, tilt, cursor trail or ambient bobbing, and much less confetti).
- **Performance:** animations use only transform, opacity and filter. Canvas work runs in `requestAnimationFrame` and is DPR-aware (capped at 2). Devices with 4 or fewer cores get half the particles. The JS bundle is about 145 KB gzipped.
