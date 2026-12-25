/* ============================================================
   Sarang Nagpal — portfolio
   1. Holographic contact card (pointer-tracked foil card)
   2. Project rendering into the wall
   3. 3D resume wall (three.js CSS3DRenderer, scroll-driven camera)
   ============================================================ */

/* Live project previews are temporarily switched off: rendering every demo
   site as a live iframe at once is too heavy. Browser-window project cards
   show a themed placeholder image (assets/img/placeholders/) instead.
   Flip this back to true to restore the live-site iframes. */
const LIVE_PREVIEWS = false;

const projects = [
  {
    name: "NeuroEvolution Flappy Bird",
    description: "Flappy Bird clone in p5.js powered by neuroevolution.",
    repo: "https://github.com/crudybagger/NeuroEvolution-Flappy-Bird",
    demo: "https://crudybagger.github.io/flappy/",
    tags: ["JavaScript", "Machine Learning", "Frontend"]
  },
  {
    name: "TODO Challenge (Frontend)",
    description: "CTF-style TODO app frontend built for practical web security exploration.",
    repo: "https://github.com/crudybagger/TODO-challenge-frontend",
    demo: "https://todo-eta-flame.vercel.app/",
    tags: ["JavaScript", "Security", "Frontend"]
  },
  {
    name: "TODO Challenge (Backend)",
    description: "Backend companion service for TODO challenge workflows and API scenarios.",
    repo: "https://github.com/crudybagger/TODO-challenge-backend",
    tags: ["JavaScript", "Backend", "API"]
  },
  {
    name: "ToDo Server",
    description: "TypeScript backend service for full-stack TODO workflows.",
    repo: "https://github.com/crudybagger/ToDo-server",
    tags: ["TypeScript", "Backend", "API"]
  },
  {
    name: "ToDo Client",
    description: "TypeScript client application for task management workflows.",
    repo: "https://github.com/crudybagger/ToDo-client",
    tags: ["TypeScript", "Frontend"]
  },
  {
    name: "Tic-Tac-Toe Multiplayer",
    description: "Multiplayer tic-tac-toe app with a dedicated websocket server.",
    repo: "https://github.com/crudybagger/tic-tac-toe",
    tags: ["TypeScript", "Frontend", "Realtime"]
  },
  {
    name: "Tic-Tac-Toe Server",
    description: "WebSocket game server handling realtime multiplayer interactions.",
    repo: "https://github.com/crudybagger/tic-tac-toe-server",
    tags: ["TypeScript", "Backend", "Realtime"]
  },
  {
    name: "Highlighter",
    description: "Chrome extension to highlight text with custom color controls.",
    repo: "https://github.com/crudybagger/Highlighter",
    demo: "https://crudybagger.github.io/Highlighter/",
    tags: ["JavaScript", "Chrome Extension", "Frontend"]
  },
  {
    name: "BlockChain",
    description: "Customizable SHA-256 blockchain API implementation.",
    repo: "https://github.com/crudybagger/BlockChain",
    demo: "https://crudybagger.github.io/BlockChain/",
    tags: ["Node.js", "Backend", "JavaScript"]
  },
  {
    name: "Find the Cat",
    description: "Audio-driven browser game to locate an invisible cat.",
    repo: "https://github.com/crudybagger/find-the-cat",
    demo: "https://crudybagger.github.io/find-the-cat/",
    tags: ["JavaScript", "Frontend", "Game"]
  },
  {
    name: "Sequence Game",
    description: "15-tile game built in React with solving mechanics.",
    repo: "https://github.com/crudybagger/sequence-game",
    demo: "https://sequence-game.vercel.app/",
    tags: ["React", "Frontend", "Game"]
  },
  {
    name: "DCF in OMNeT++",
    description: "Distributed Coordination Function implementation for CSMA/CA simulations.",
    repo: "https://github.com/crudybagger/DCF",
    tags: ["C++", "Systems", "Networking"]
  },
  {
    name: "Gate Lab",
    description: "Go inference gateway with two random forest replicas, Prometheus metrics and an interactive failure experiment.",
    repo: "https://github.com/crudybagger/gate-lab",
    demo: "https://crudybagger.github.io/gate-lab/",
    tags: ["Go", "MLOps", "Prometheus"]
  },
  {
    name: "Pulse Telemetry",
    description: "Replay-safe industrial telemetry in Python and SQLite, with an interactive event-time explorer.",
    repo: "https://github.com/crudybagger/pulse-telemetry",
    demo: "https://crudybagger.github.io/pulse-telemetry/",
    tags: ["Python", "SQLite", "Data Engineering"]
  }
];

/* ---------------- holographic contact card ---------------- */

(function initHoloCard() {
  const card = document.getElementById("holo-card");
  if (!card) return;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const setPointer = (px, py) => {
    const nx = px / 100 - 0.5;
    const ny = py / 100 - 0.5;
    card.style.setProperty("--px", px.toFixed(2));
    card.style.setProperty("--py", py.toFixed(2));
    card.style.setProperty("--rx", (-ny * 16).toFixed(2) + "deg");
    card.style.setProperty("--ry", (nx * 20).toFixed(2) + "deg");
    card.style.setProperty("--pfc", Math.min(Math.hypot(nx, ny) * 2, 1).toFixed(3));
  };

  /* The foil tilt needs a precise pointer. On touch devices the card must
     never hijack swipes meant to scroll the page, so both the tracking
     listeners here and the touch-action lock (index.css) stay pointer-fine
     only. Phones keep the static showcase tilt set below. */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.classList.add("tracking");
      setPointer(
        clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
        clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)
      );
    });

    card.addEventListener("pointerleave", () => {
      card.classList.remove("tracking"); /* re-enables the eased return transition */
      setPointer(50, 50);
    });
  }

  setPointer(62, 36);
})();

/* ---------------- small-screen notice ----------------
   Phones keep the 3D corridor but pause the live project previews. Explain
   that once per browsing session (sessionStorage), so refreshing or
   navigating back stays quiet. */

(function initMobileNote() {
  const note = document.getElementById("mobile-note");
  const close = document.getElementById("mobile-note-close");
  if (!note || !close) return;

  const isDismissed = () => {
    try { return sessionStorage.getItem("mobile-note-dismissed") === "1"; }
    catch (error) { return false; } /* private mode: just show it again */
  };

  close.addEventListener("click", () => {
    note.hidden = true;
    try { sessionStorage.setItem("mobile-note-dismissed", "1"); } catch (error) { /* private mode */ }
  });

  if (window.matchMedia("(max-width: 719px)").matches && !isDismissed()) {
    note.hidden = false;
  }
})();

/* Corridor half-width: the walls the project paintings hang on */
const GALLERY_WALL_X = 430;

/* ---------------- project cards into the wall ---------------- */

(function renderProjects() {
  const host = document.getElementById("projects-wall");
  if (!host) return;

  /* Gallery hallway: paintings hang on the left/right walls in a zig-zag,
     offset by half a spacing, so each scroll step frames exactly one. */
  const GALLERY_START = -3750;
  const PAIR_SPACING = 560;

  projects.forEach((project, index) => {
    const side = index % 2; /* 0 = left wall, 1 = right wall */
    const z = GALLERY_START - Math.floor(index / 2) * PAIR_SPACING - side * (PAIR_SPACING / 2);

    const card = document.createElement("article");
    const tags = project.tags.map((tag) => `<span class="chip">${tag}</span>`).join("");
    const num = String(index + 1).padStart(2, "0");

    /* Projects with a live link hang as mini browser windows running the
       real site; the others stay framed paintings. */
    if (project.demo) {
      let urlLabel = project.demo;
      try {
        const demo = new URL(project.demo);
        urlLabel = (demo.hostname.replace(/^www\./, "") + demo.pathname).replace(/\/+$/, "");
      } catch (error) { /* keep the raw string if the URL is malformed */ }
      /* While LIVE_PREVIEWS is off, the window's viewport shows a themed
         placeholder image instead of running the real site. */
      const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const viewportBody = LIVE_PREVIEWS ? `
          <div class="browser__loading" aria-hidden="true"><span class="browser__spinner"></span><span>Loading live site…</span></div>
          <iframe class="browser__frame" data-src="${project.demo}" title="${project.name} — live demo"></iframe>
          <div class="browser__fallback" hidden>
            <p>The live preview couldn’t load here.</p>
            <a href="${project.demo}" target="_blank" rel="noopener">Open the live site&nbsp;↗</a>
          </div>` : `
          <img class="browser__placeholder" src="assets/img/placeholders/${num}-${slug}.svg" alt="${project.name} — preview placeholder" loading="lazy">`;
      card.className = "wcard wcard--proj wcard--browser";
      card.innerHTML = `
      <div class="wcard__proj-head">
        <h3>${project.name}</h3>
        <span class="wcard__proj-num">${num}</span>
      </div>
      <div class="browser">
        <div class="browser__bar">
          <span class="browser__dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="browser__url" title="${project.demo}">${urlLabel}</span>
          <a class="browser__open" href="${project.demo}" target="_blank" rel="noopener" aria-label="Open ${project.name} in a new tab">↗</a>
        </div>
        <div class="browser__viewport">${viewportBody}
          <span class="browser__hint" aria-hidden="true">Open live&nbsp;↗</span>
        </div>
      </div>
      <p class="wcard__desc">${project.description}</p>
      <div class="chips">${tags}</div>
      <div class="wcard__actions">
        <a href="${project.repo}" target="_blank" rel="noopener">GitHub</a>
        <a class="wcard__actions--live" href="${project.demo}" target="_blank" rel="noopener">Live ↗</a>
      </div>`;

      /* Placeholder mode has no frame to spin up: mark the card as loaded so
         the fog loop (and the flat fallback observer) never try to activate it. */
      if (!LIVE_PREVIEWS) card.dataset.liveLoaded = "1";

      /* In focus mode the window itself opens the live site in a new tab;
         unfocused clicks bubble up and just swing the camera in. */
      const viewport = card.querySelector(".browser__viewport");
      if (viewport) {
        viewport.addEventListener("click", (event) => {
          if (!card.classList.contains("is-live")) return;
          event.stopPropagation(); /* the card handler must not re-focus */
          window.open(project.demo, "_blank", "noopener");
        });
      }
    } else {
      card.className = "wcard wcard--proj wcard--painting";
      card.innerHTML = `
      <div class="wcard__proj-head">
        <h3>${project.name}</h3>
        <span class="wcard__proj-num">${num}</span>
      </div>
      <p class="wcard__desc">${project.description}</p>
      <div class="chips">${tags}</div>
      <div class="wcard__actions">
        <a href="${project.repo}" target="_blank" rel="noopener">GitHub</a>
      </div>`;
    }

    /* 3D placement: flush on the corridor walls, normals facing into the hallway */
    card.dataset.wx = String(side ? GALLERY_WALL_X : -GALLERY_WALL_X);
    card.dataset.wy = "0";
    card.dataset.wz = String(z);
    card.dataset.wry = side ? "-90" : "90";

    host.appendChild(card);
  });

  /* Re-stage the neighbours around the gallery (initWall reads these data-wz
     values only after this IIFE has run): the Cloud & DevOps panel becomes
     the closing wall piece of the zig-zag, and the contact card moves beyond
     it so the camera's final stop stays in front of it. */
  const panelZ = GALLERY_START - Math.floor(projects.length / 2) * PAIR_SPACING;
  const panelSide = projects.length % 2; /* continues the zig-zag */

  const skillsPanel = document.querySelector("#projects .wpanel");
  if (skillsPanel) {
    skillsPanel.dataset.wx = String(panelSide ? GALLERY_WALL_X : -GALLERY_WALL_X);
    skillsPanel.dataset.wy = "0";
    skillsPanel.dataset.wz = String(panelZ);
    skillsPanel.dataset.wry = panelSide ? "-90" : "90";
  }

  const contactCard = document.querySelector("#contact .wcard--end");
  if (contactCard) {
    contactCard.dataset.wx = "0";
    contactCard.dataset.wz = String(panelZ - 900);
  }
})();

/* ---------------- live browser windows ----------------
   The iframes stay src-less until the visitor is close to them: in 3D wall
   mode the depth-fog loop assigns src by camera distance, in the flat
   fallback an IntersectionObserver does it as cards scroll into view.
   All of this sleeps while LIVE_PREVIEWS is off (placeholder mode). */

function activateBrowserFrame(card) {
  if (!LIVE_PREVIEWS) return; /* placeholder mode: nothing to load */
  if (card.dataset.liveLoaded) return;
  card.dataset.liveLoaded = "1";

  const frame = card.querySelector(".browser__frame");
  if (!frame) return;
  const loading = card.querySelector(".browser__loading");
  const fallback = card.querySelector(".browser__fallback");

  /* Small screens keep the 3D corridor but never load the live sites: a
     dozen simultaneous live pages is far too heavy for mobile GPUs, memory
     and battery. The window swaps to its open-in-a-new-tab fallback card. */
  if (window.matchMedia("(max-width: 719px)").matches) {
    frame.remove();
    if (loading) loading.remove();
    if (fallback) {
      const text = fallback.querySelector("p");
      if (text) text.textContent = "Live previews are paused on small screens.";
      fallback.hidden = false;
    }
    return;
  }

  /* Cross-origin sites can’t be probed for “blocked by X-Frame-Options”, so
     treat “no load event within 12s” as unavailable and offer the
     open-in-a-new-tab fallback instead of a blank window. */
  let settled = false;
  const showFallback = () => {
    if (settled) return;
    settled = true;
    frame.remove();
    if (loading) loading.remove();
    if (fallback) fallback.hidden = false;
  };
  const timer = window.setTimeout(showFallback, 12000);

  frame.addEventListener("load", () => {
    settled = true;
    window.clearTimeout(timer);
    if (loading) loading.classList.add("is-done");
  });
  frame.addEventListener("error", showFallback);

  frame.src = frame.dataset.src;
}

function initFlatBrowserFrames() {
  if (!LIVE_PREVIEWS) return; /* placeholder mode: nothing to load */
  const cards = [...document.querySelectorAll(".wcard--browser")];
  if (!cards.length) return;
  if (!("IntersectionObserver" in window)) {
    cards.forEach(activateBrowserFrame);
    return;
  }
  const observer = new IntersectionObserver((batch) => {
    for (const item of batch) {
      if (item.isIntersecting) {
        activateBrowserFrame(item.target);
        observer.unobserve(item.target);
      }
    }
  }, { rootMargin: "900px 0px" });
  cards.forEach((card) => observer.observe(card));
}

/* ---------------- 3D resume wall ----------------
   Cards are real DOM elements placed in a three.js CSS3D scene, so every
   link stays clickable. Scrolling dollies the camera backwards through the
   corridor of cards; the page uses a tall "scroll driver" spacer for that. */

/* Small screens keep the full 3D hallway — only reduced motion (or a failed
   CDN load) drops to the flat layout. Phones just never spin up the live
   iframes (see activateBrowserFrame) so the corridor stays smooth. */
(async function initWall() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    initFlatBrowserFrames(); /* flat fallback */
    return;
  }

  let THREE;
  let CSS3DRenderer;
  let CSS3DObject;
  try {
    THREE = await import("three");
    ({ CSS3DRenderer, CSS3DObject } = await import("three/addons/renderers/CSS3DRenderer.js"));
  } catch (error) {
    console.warn("3D wall disabled (three.js unavailable), using flat layout.", error);
    initFlatBrowserFrames();
    return;
  }

  const hero = document.querySelector(".hero");
  const host = document.getElementById("wall");
  const content = document.getElementById("wall-content");
  const driver = document.getElementById("scroll-driver");
  const hudBar = document.getElementById("hud-bar");
  const hudZone = document.getElementById("hud-zone");

  const scene = new THREE.Scene();

  /* Portrait phones would get a razor-thin horizontal field of view at the
     desktop fov of 50°, pushing side-hung cards out of frame far too early.
     Widen the vertical fov on narrow aspects (keeping the horizontal fov of
     the desktop view); landscape and desktop stay at exactly 50°. */
  const fovForAspect = (aspect) => {
    const widened = (2 * Math.atan(Math.tan((50 * Math.PI) / 360) / Math.max(aspect, 0.1)) * 180) / Math.PI;
    return Math.min(75, Math.max(50, widened));
  };
  const camera = new THREE.PerspectiveCamera(
    fovForAspect(window.innerWidth / window.innerHeight),
    window.innerWidth / window.innerHeight,
    1,
    20000
  );
  camera.position.set(0, 0, 0);

  const renderer = new CSS3DRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight);
  host.appendChild(renderer.domElement);
  document.body.classList.add("wall-3d");

  /* Place every element carrying wall coordinates into the scene */
  const lateralScale = Math.min(Math.max(window.innerWidth / 1500, 0.62), 1);
  const entries = [];

  content.querySelectorAll("[data-wz]").forEach((element) => {
    const object = new CSS3DObject(element);
    object.position.set(
      (parseFloat(element.dataset.wx) || 0) * lateralScale,
      parseFloat(element.dataset.wy) || 0,
      parseFloat(element.dataset.wz) || 0
    );
    object.rotation.y = ((parseFloat(element.dataset.wry) || 0) * Math.PI) / 180;
    scene.add(object);
    entries.push({ object, element });
  });

  const farZ = Math.min(...entries.map((entry) => entry.object.position.z));
  const endZ = farZ + 820; /* camera stops just in front of the end wall */
  const travel = -endZ;

  /* Corridor floor + ceiling grids — width matches the hallway walls */
  const corridorHalfWidth = GALLERY_WALL_X * lateralScale + 12;
  const corridorLength = Math.round(travel + 2600);
  const makeGrid = (className, y, flip) => {
    const element = document.createElement("div");
    element.className = className;
    element.style.width = `${Math.round(corridorHalfWidth * 2)}px`;
    element.style.height = `${corridorLength}px`;
    const object = new CSS3DObject(element);
    object.rotation.x = (flip ? 1 : -1) * Math.PI / 2;
    object.position.set(0, y, endZ / 2 - 400);
    scene.add(object);
  };
  makeGrid("wgrid wgrid--floor", -560, false);
  makeGrid("wgrid wgrid--ceiling", 560, true);

  /* Hallway side walls the project paintings hang on. They sit 12px behind
     the painting planes so coplanar elements never fight for paint order. */
  const makeWall = (side) => {
    const element = document.createElement("div");
    element.className = "wgrid wgrid--wall";
    element.style.width = `${corridorLength}px`;
    element.style.height = "1120px";
    const object = new CSS3DObject(element);
    object.rotation.y = -side * Math.PI / 2; /* left wall faces +X, right faces -X */
    object.position.set(side * corridorHalfWidth, 0, endZ / 2 - 400);
    scene.add(object);
  };
  makeWall(-1);
  makeWall(1);

  /* Virtual page height that drives the camera dolly */
  const setDriverHeight = () => {
    driver.style.height = `${Math.round(travel + window.innerHeight * 0.75)}px`;
  };
  setDriverHeight();

  /* Entrance hold: once the sticky stage has fully replaced the hero, the
     camera stays parked at the hallway entrance for this much scroll before
     the walk begins — a beat to take the doorway in. */
  let holdPx = Math.round(window.innerHeight * 0.5);

  /* Hero boundary: the scroll offset at which the stage sticks and fills
     the viewport. Measured live rather than cached — a stuck sticky
     element's offsetTop reports its sticky-adjusted position in Chrome, so
     a reload with the scroll restored mid-hallway would otherwise reset the
     camera to the entrance, and the hero can also change height after load
     (webfonts, window resizes). */
  let stageTop = 0;
  const measureStageTop = () => {
    stageTop = hero ? Math.max(hero.getBoundingClientRect().bottom + window.scrollY, 0) : 0;
  };
  measureStageTop();

  /* Right-side section index: buttons fly to each zone of the timeline.
     Section depths are read from the wall elements' own data-wz attributes. */
  const indexNav = document.getElementById("wall-index");
  const indexCurrent = document.getElementById("wall-index-current");
  const indexFill = document.getElementById("wall-index-fill");

  const sectionAnchors = {
    experience: "#experience .wsec__head",
    projects: "#projects .wsec__head",
    education: "#education .wsec__head",
    certifications: "#education .wcard--cert",
    contact: "#contact .wcard--end"
  };

  const sections = [...indexNav.querySelectorAll(".wall-index__btn")].map((btn) => {
    const anchor = document.querySelector(sectionAnchors[btn.dataset.section]);
    const z = parseFloat(anchor.dataset.wz) || 0;
    return {
      label: btn.querySelector(".wall-index__label").textContent,
      btn,
      z,
      arrivalZ: Math.min(Math.max(z + 700, endZ), 0) /* camera z when the section is reached */
    };
  });

  const zones = sections
    .map((section, i) => ({ p: i === 0 ? 0 : section.arrivalZ / endZ, label: section.label }))
    .reverse();

  indexNav.addEventListener("click", (event) => {
    const btn = event.target.closest(".wall-index__btn");
    if (!btn) return;
    const section = sections.find((item) => item.btn === btn);
    closeFocus(); /* step out of any painting view first */
    window.scrollTo({ top: scrollForCameraZ(section.arrivalZ), behavior: "smooth" });
    targetFocusY = 0; /* recentre the camera */
  });

  let targetZ = 0;
  let currentZ = 40;
  let pointerNX = 0;
  let pointerNY = 0;
  let targetFocusY = 0;
  let focus = null; /* active painting view: { entry, x, y, z, ry } camera pose */

  /* Page scroll offset that parks the camera at a given hallway depth:
     hero boundary + entrance hold + the scroll-driven dolly span. */
  function scrollForCameraZ(z) {
    const span = Math.max(driver.offsetHeight - window.innerHeight, 1);
    return stageTop + holdPx + span * (z / endZ);
  }

  function updateScroll() {
    measureStageTop();
    const span = Math.max(driver.offsetHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max((window.scrollY - stageTop - holdPx) / span, 0), 1);
    targetZ = endZ * progress;
    hudBar.style.width = (progress * 100).toFixed(1) + "%";
    for (const zone of zones) {
      if (progress >= zone.p) {
        hudZone.textContent = zone.label;
        break;
      }
    }

    /* live section index: active button, counter and rail fill */
    let activeIndex = 0;
    sections.forEach((section, i) => {
      if (progress >= section.arrivalZ / endZ) activeIndex = i;
    });
    sections.forEach((section, i) => section.btn.classList.toggle("active", i === activeIndex));
    indexCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
    indexFill.style.height = (progress * 100).toFixed(1) + "%";
  }

  window.addEventListener("scroll", updateScroll, { passive: true });

  /* Subtle drag-free look-around parallax — desktop pointers only: on touch
     devices pointermove fires mid-gesture while scrolling and would fight
     the scroll-driven dolly. */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      pointerNX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerNY = (event.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  /* Clicking a wall card auto-scrolls the timeline so the card lands
     at the top of the viewport. Scroll still drives the camera, so we
     simply scroll the page to the offset that maps to the card's depth. */
  const FOCUS_DISTANCE = 900; /* how far in front of a card the camera stops */

  function focusEntry(entry) {
    const card = entry.object;
    const targetCamZ = Math.min(Math.max(card.position.z + FOCUS_DISTANCE, endZ), 0);
    window.scrollTo({ top: scrollForCameraZ(targetCamZ), behavior: "smooth" });

    /* Nudge the camera down so the card sits in the upper part of the screen */
    const visibleHeight = 2 * FOCUS_DISTANCE * Math.tan(((camera.fov * Math.PI) / 180) / 2);
    targetFocusY = card.position.y - visibleHeight * 0.2;
  }

  /* --- gallery focus mode: clicking a painting swings the camera off the
     corridor axis to look at the artwork head-on. The card is real DOM,
     so its GitHub/Live links stay clickable in this zoomed view. --- */

  function enterFocus(entry) {
    const card = entry.object;
    const leftWall = card.position.x < 0;
    const fovY = (camera.fov * Math.PI) / 180;
    /* distance that fills ~70% of the viewport height with the painting */
    const fit = (entry.element.offsetHeight * 1.45) / (2 * Math.tan(fovY / 2));
    const dist = Math.min(Math.max(fit, 300), 700);
    focus = {
      entry,
      x: card.position.x + (leftWall ? dist : -dist),
      y: card.position.y,
      z: card.position.z,
      ry: leftWall ? Math.PI / 2 : -Math.PI / 2
    };
    document.body.classList.add("wall-focused");
    entry.element.classList.add("is-live"); /* marks the window as click-to-open */
    document.documentElement.style.overflow = "hidden"; /* freeze the scroll dolly */
  }

  function closeFocus() {
    if (!focus) return;
    const z = focus.z;
    focus.entry.element.classList.remove("is-live");
    focus = null;
    document.body.classList.remove("wall-focused");
    document.documentElement.style.overflow = "";
    /* Resume the hallway exactly at the painting's depth: park the page scroll
       there so the scroll-driven camera picks up again without a jump. */
    currentZ = camera.position.z;
    window.scrollTo({ top: scrollForCameraZ(z), behavior: "auto" });
    targetZ = z;
  }

  entries.forEach((entry) => {
    entry.element.addEventListener("click", (event) => {
      /* An unfocused browser window swallows the whole card — its links
         included — and swings the camera in first; the buttons only work
         once the card is in focus. */
      if (entry.element.classList.contains("wcard--browser") &&
          !entry.element.classList.contains("is-live")) {
        event.preventDefault(); /* keep clicks off the GitHub/Live buttons */
        enterFocus(entry);
        return;
      }
      if (event.target.closest("a")) return; /* links keep their normal behaviour */
      if (entry.element.classList.contains("wcard--proj")) enterFocus(entry);
      else focusEntry(entry);
    });
  });

  /* Any manual navigation releases the focus offset and recenters the camera;
     while a painting is in focus, the same gestures step back into the hallway */
  const closeButton = document.getElementById("gallery-close");
  const clearFocus = () => {
    if (focus) { closeFocus(); return; }
    targetFocusY = 0;
  };
  if (closeButton) closeButton.addEventListener("click", closeFocus);
  window.addEventListener("wheel", clearFocus, { passive: true });
  /* On touch, the first finger down must not eat taps that are heading for a
     link, a button or any wall piece (those navigate, open the live site or
     switch focus); touching the corridor itself steps back into the hallway. */
  window.addEventListener("touchstart", (event) => {
    if (!focus) return;
    if (event.target.closest("a, button, .wcard, .wpanel, .wsec__head")) return;
    closeFocus();
  }, { passive: true });
  window.addEventListener("keydown", clearFocus);

  /* Depth fog: fade cards in from the distance and out as they pass the camera.
     While a painting is in focus it stays lit and everything else recedes.
     Values are quantised and cached so the iframe-bearing browser windows are
     not restyled on every single frame. */
  function applyFog() {
    for (const { object, element } of entries) {
      const distance = camera.position.z - object.position.z; /* positive = ahead */

      /* live-site frames spin up shortly before their window slides into view */
      if (!element.dataset.liveLoaded &&
          distance < 2500 && distance > -600 &&
          element.classList.contains("wcard--browser")) {
        activateBrowserFrame(element);
      }

      let opacity = 1;
      let brightness = 1;
      if (focus) {
        const isFocused = focus.entry.object === object;
        opacity = isFocused ? 1 : 0.14;
        brightness = isFocused ? 1 : 0.5;
      } else {
        if (distance < 320) opacity = Math.max(distance / 320, 0);
        if (distance > 2500) opacity = Math.max(0, 1 - (distance - 2500) / 1700);
        brightness = 0.62 + 0.38 * Math.min(distance / 2400, 1);
      }

      const qOpacity = Math.round(opacity * 32) / 32;
      const qBrightness = Math.round(brightness * 32) / 32;
      const fogKey = qOpacity + ":" + qBrightness;
      if (element.__fogKey !== fogKey) {
        element.__fogKey = fogKey;
        element.style.opacity = String(qOpacity);
        element.style.filter = qBrightness >= 1 ? "none" : `brightness(${qBrightness})`;
      }
    }
  }

  function frame() {
    if (focus) {
      /* fly to the head-on painting view */
      camera.position.x += (focus.x - camera.position.x) * 0.06;
      camera.position.y += (focus.y - camera.position.y) * 0.06;
      camera.position.z += (focus.z - camera.position.z) * 0.07;
      camera.rotation.y += (focus.ry - camera.rotation.y) * 0.06;
      camera.rotation.x += -camera.rotation.x * 0.06;
    } else {
      /* scroll-driven hallway dolly */
      currentZ += (targetZ - currentZ) * 0.07;
      camera.position.z = currentZ;
      camera.position.x += -camera.position.x * 0.06;
      camera.position.y += (targetFocusY - camera.position.y) * 0.06;
      camera.rotation.y += (-pointerNX * 0.05 - camera.rotation.y) * 0.04;
      camera.rotation.x += (-pointerNY * 0.03 - camera.rotation.x) * 0.04;

      /* Reveal parallax: while the sticky stage is still sliding up behind
         the hero, the on-screen band would frame only the ceiling-heavy top
         half of the entrance view, which reads as a tilted, from-above
         perspective. Panning the rendered view up by half the remaining
         slide keeps the vanishing point centred in whatever band is
         actually visible — the hallway opens up centred from the bottom
         edge instead. Once the stage sticks, the pan is zero. */
      const reveal = Math.max(stageTop - window.scrollY, 0);
      const shift = Math.round(reveal / 2);
      if (host.__revealShift !== shift) {
        host.__revealShift = shift;
        host.style.transform = shift > 0 ? `translateY(${-shift}px)` : "";
      }
    }
    applyFog();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => {
    /* The layout mode no longer depends on width, so rotations and URL-bar
       collapses only need a fresh projection (incl. the portrait fov). The
       scroll mapping is re-derived too: the hero boundary, entrance hold and
       driver height all scale with the viewport. */
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = fovForAspect(camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    holdPx = Math.round(window.innerHeight * 0.5);
    setDriverHeight();
    updateScroll();
  });

  updateScroll();
  currentZ = targetZ; /* no fly-in when the page loads mid-hallway */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateScroll()); /* webfonts can move the hero boundary */
  }
  frame();
})();

