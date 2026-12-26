# The Wall Frames: How Live Projects Render on the Hallway

Projects that ship a live link don't hang as static artwork in the 3D gallery —
they hang as **real, running browser windows**. This article describes exactly
what gets rendered inside a frame, what capabilities the frame gives you, and
how to make your project look great in it.

## What exactly is in the frame

The frame is **not a screenshot, a thumbnail, or a preview service**. It is a
plain `<iframe>` that loads your project's live URL — the exact string in the
project's `demo` field — completely unmodified:

```html
<div class="browser">                      <!-- the window chrome -->
  <div class="browser__bar">               <!-- title bar -->
    <span class="browser__dots">…</span>    <!-- traffic lights -->
    <span class="browser__url">…</span>     <!-- hostname + path pill -->
    <a class="browser__open" href="…">↗</a> <!-- open in a real tab -->
  </div>
  <div class="browser__viewport">
    <iframe class="browser__frame" src="{demo}"></iframe>
  </div>
</div>
```

Consequences of that decision:

- **Your full document renders.** HTML, CSS, JS, canvas, WebGL, audio, video,
  animations, web fonts — everything a normal browser tab can do, the frame
  can do. Nothing is stripped, proxied, or rewritten.
- **No sandbox attribute is applied.** Scripts, `localStorage`, cookies, and
  pointer lock all work. (Demos hosted on `crudybagger.github.io` are even
  same-origin with the portfolio, so they behave exactly like a same-site
  embed.)
- **The URL is loaded verbatim**, so *you* control what the frame shows. If
  you want a curated preview state, point `demo` at a tailored URL —
  `https://your.site/?embed=1` or a dedicated `/demo` route. The title-bar
  pill simply displays your hostname + path.
- **It renders live, but in the 3D hallway it's a look-don't-touch preview.**
  The frame takes no direct input in the corridor — clicking it in focus mode
  opens the real site in a new tab (see the lifecycle below). In the flat
  fallback (reduced motion / failed CDN) the frame is a fully interactive
  embed.
- **Small screens never load the frame at all.** Phones get the same 3D
  hallway, but the iframe is skipped entirely for performance: the window
  shows a paused card with an open-in-a-new-tab link instead.

## Frame geometry and load timing

| Property            | Value                                                        |
| ------------------- | ------------------------------------------------------------ |
| Viewport (3D wall)  | ≈ 378 × 300 CSS px — a 420 px-wide card minus padding/borders (240 px tall on phones) |
| Viewport (flat fallback) | ≈ 388 × 300 px desktop, 240 px tall on phones          |
| Aspect ratio        | ≈ 1.26 : 1                                                  |
| On-screen scale     | When focused, the window fills roughly 70% of the viewport height — content is magnified ~2–3×, so use crisp, vector or high-DPI assets |
| Loading             | Lazy: the `src` is assigned only when the camera flies within ~2500 world units of the frame; frames deep in the corridor cost nothing until approached. On small screens (≤ 719 px) it is never assigned — the paused fallback card shows instead |
| Load budget         | If no `load` event fires within 12 s, the frame swaps to an "Open the live site ↗" fallback card |
| Depth fog           | Distant frames are dimmed (`brightness()`) as part of the hallway atmosphere; a focused frame is fully lit |

## The interaction lifecycle

1. **In the hallway** — the window is a live, non-interactive preview
   (`pointer-events: none`): your site renders in real time, but hover and
   clicks don't reach it, and page scrolling keeps driving the camera dolly.
   Treat this as your *idle poster* state: whatever renders without
   interaction is your gallery presence.
2. **Click anywhere on the card** — the camera swings head-on to the frame.
   While unfocused, the whole card acts as a single button: clicks do not
   pass through to the GitHub/Live links yet.
3. **In focus mode** — clicking the window opens the live site in a **new
   browser tab** (an "Open live ↗" hover hint marks the hotspot), and the
   card's links (GitHub, Live, ↗) come alive too. The embedded preview
   itself stays non-interactive — the new tab is the real session.
4. **Esc / wheel / "Back to hallway"** — the camera returns to the corridor.

So a frame is a three-stage funnel: an unattended *attract mode*, a zoomed
preview, then a full tab on demand. Design the first two; the tab is your
site as usual.

## Hard requirements

These aren't stylistic — the frame literally cannot show your site without
them:

- **Serve over HTTPS.** Mixed content is blocked inside an embed.
- **Don't forbid framing.** No `X-Frame-Options: DENY/SAMEORIGIN` and no
  `Content-Security-Policy: frame-ancestors` that excludes the portfolio
  origin. (GitHub Pages and Vercel default to embeddable.)
- **No interstitials.** Cookie-consent overlays, login walls, or "click to
  enter" splash screens become the artwork. Land directly on content.
- **Load within ~12 s.** A first paint that never arrives triggers the
  fallback card.
- **Don't navigate the top window.** Links inside the frame should navigate
  within the iframe or open a new tab (`target="_blank"`). A
  `target="_top"` / `window.top` redirect would hijack the whole portfolio
  tab.

## Design guidelines for a nice render

1. **Poster-first.** The first paint *is* the exhibit. Put your most visually
   interesting, self-animating state in the initial view — a running
   simulation, an ambient animation, a live chart — not a "Press start"
   screen.
2. **Fit the small viewport.** Layout should reflow to ~380 px wide without
   horizontal clipping or a horizontal scrollbar. The glanceable story
   should fit in ~300 px of height; deeper content can scroll once focused.
3. **Design dark-friendly.** The hallway is deep navy with teal/blue accents.
   Sites with dark or dim-friendly themes sit naturally in the corridor;
   a pure-white page will glare like a lightbox. Your call — but know the
   stage you're hanging on.
4. **Cold-state resilience.** Assume no cookies, no prior visits, no saved
   progress. If a demo needs state, seed it via URL params.
5. **Autoplay media muted.** Browsers block unmuted autoplay until a user
   gesture anyway, and the frame only becomes interactive in focus mode —
   so start silent and come alive on contact.
6. **Stay light on first load.** The frame lazy-loads, but everything you
   fetch at startup happens while the visitor is watching the approach.
   Defer heavy assets until first interaction if you can.

## TL;DR

The wall frame is a live browser window running your deployed site, verbatim,
at ~380×300 px, lazy-loaded, non-interactive in the hallway and click-to-open
in a new tab once focused. Keep it HTTPS, embeddable, fast, interstitial-free,
and dark-friendly — and point `demo` at whatever URL best shows your project
off.
