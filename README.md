# crudybagger.github.io

Sarang Nagpal’s portfolio is a static GitHub Pages site. Run
`python3 -m http.server 8000` from the repository root and open
[localhost:8000](http://localhost:8000) to preview it. There is no build step.

## Updating the site

- Edit the copy and links in `index.html`. The order of the entries in
  `#project-list` determines their order on the site. Keep the illustrated
  `.featured` entries first and group related repositories in the same entry.
- `index.js` switches between the featured cards and the full project list,
  manages mobile navigation and handles copying the email address. With scripts
  disabled, the full list and all links are still available.
- `index.css` handles layout, including the rooftop scene on narrow screens
  and reduced motion. The images are in `assets/img/portfolio/`. Geist and
  Geist Mono are self-hosted under the [SIL Open Font License](assets/fonts/Geist-OFL.txt).
- The résumé links use `assets/Resume.pdf`. The existing upload workflow backs
  up that file and replaces it when a PDF is pushed to `upload/`.

<details>
<summary>Archived notes on the previous 3D hallway design</summary>

## Highlights

- **Holographic contact card** — pointer-tracked iridescent ID card in the hero with every
  contact detail (email, phone, GitHub, LinkedIn, location) plus the résumé download.
- **3D resume hallway** — experience and education hang as centered installations while the
  projects line the left and right walls of a gallery corridor (three.js `CSS3DRenderer`).
  Projects with a live link hang as mini browser windows that actually run the live site
  (lazy-loaded iframes, click-to-open in a new tab once focused); the rest stay framed paintings.
  Scrolling walks the camera down the hallway; clicking a piece swings the camera head-on
  to it (links inside stay clickable) with an Esc / wheel / "Back to hallway" way back.
- **Mobile = full 3D hallway** — phones run the same three.js corridor as desktop; the live
  project iframes are simply never loaded there (open-in-a-new-tab fallback cards instead),
  and the camera fov widens on portrait aspects so side-hung pieces stay in frame. A one-line
  dismissible notice (once per session) explains the paused previews.
- **Graceful fallback** — `prefers-reduced-motion` or a failed CDN load fall back to a clean
  flat layout with identical content.
- **Mobile & touch accessibility** — the holo-card tilt and camera parallax stay
  pointer-fine only, so touch scrolling is never hijacked; icon-only nav links keep their
  accessible names and 44 px tap targets; safe-area insets and `100vh`→`100svh` fallbacks
  keep renders correct across aspect ratios and rotations.

## Structure

| File              | Purpose                                            |
| ----------------- | -------------------------------------------------- |
| `index.html`      | Content: hero card + all resume wall sections       |
| `index.css`       | Design system, holo-card foil/glare, wall + flat UI |
| `index.js`        | Pointer tracking, project rendering, 3D wall logic |
| `PROJECT_WALL.md` | Guide: how live projects render in the hallway frames |

Static site — no build step. three.js is loaded from a CDN via an import map.

</details>

## Cover letter backbones

`cover_letter/` holds reusable cover-letter backbones for Werkstudent applications —
`backbone_en.md` (English) and `backbone_de.md` (simple German) — plus
`cover_letter/README.md`, a guide that lets any AI agent research a company, fill the
placeholders, and produce a tailored letter while keeping the tone, format, and facts
intact.
