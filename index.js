/* ============================================================
   Sarang Nagpal — portfolio
   1. Holographic contact card (pointer-tracked foil card)
   2. Project rendering into the wall
   3. 3D resume wall (three.js CSS3DRenderer, scroll-driven camera)
   ============================================================ */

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

  setPointer(62, 36);
})();

/* ---------------- project cards into the wall ---------------- */

(function renderProjects() {
  const host = document.getElementById("projects-wall");
  if (!host) return;

  const columns = [-350, 0, 350];

  projects.forEach((project, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);

    const card = document.createElement("article");
    card.className = "wcard wcard--proj";
    const tags = project.tags.map((tag) => `<span class="chip">${tag}</span>`).join("");
    card.innerHTML = `
      <div class="wcard__proj-head">
        <h3>${project.name}</h3>
        <span class="wcard__proj-num">${String(index + 1).padStart(2, "0")}</span>
      </div>
      <p class="wcard__desc">${project.description}</p>
      <div class="chips">${tags}</div>
      <div class="wcard__actions">
        <a href="${project.repo}" target="_blank" rel="noopener">GitHub</a>
        ${project.demo ? `<a class="wcard__actions--live" href="${project.demo}" target="_blank" rel="noopener">Live ↗</a>` : ""}
      </div>`;

    /* 3D placement: 3-wide grid receding into the screen */
    card.dataset.wx = String(columns[col]);
    card.dataset.wy = row % 2 === 0 ? "-30" : "30";
    card.dataset.wz = String(-3230 - row * 640);
    card.dataset.wry = col === 0 ? "9" : col === 2 ? "-9" : "0";

    host.appendChild(card);
  });
})();

/* ---------------- 3D resume wall ----------------
   Cards are real DOM elements placed in a three.js CSS3D scene, so every
   link stays clickable. Scrolling dollies the camera backwards through the
   corridor of cards; the page uses a tall "scroll driver" spacer for that. */

(async function initWall() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smallScreen = window.matchMedia("(max-width: 719px)").matches;
  if (reducedMotion || smallScreen) return; /* flat fallback */

  let THREE;
  let CSS3DRenderer;
  let CSS3DObject;
  try {
    THREE = await import("three");
    ({ CSS3DRenderer, CSS3DObject } = await import("three/addons/renderers/CSS3DRenderer.js"));
  } catch (error) {
    console.warn("3D wall disabled (three.js unavailable), using flat layout.", error);
    return;
  }

  const stage = document.getElementById("stage-wrap");
  const host = document.getElementById("wall");
  const content = document.getElementById("wall-content");
  const driver = document.getElementById("scroll-driver");
  const hudBar = document.getElementById("hud-bar");
  const hudZone = document.getElementById("hud-zone");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 20000);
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

  /* Corridor floor + ceiling grids */
  const makeGrid = (className, y, flip) => {
    const element = document.createElement("div");
    element.className = className;
    element.style.width = "3600px";
    element.style.height = `${Math.round(travel + 2600)}px`;
    const object = new CSS3DObject(element);
    object.rotation.x = (flip ? 1 : -1) * Math.PI / 2;
    object.position.set(0, y, endZ / 2 - 400);
    scene.add(object);
  };
  makeGrid("wgrid wgrid--floor", -560, false);
  makeGrid("wgrid wgrid--ceiling", 560, true);

  /* Virtual page height that drives the camera dolly */
  driver.style.height = `${Math.round(travel + window.innerHeight * 0.75)}px`;

  const stageTop = stage.offsetTop;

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
    const span = Math.max(driver.offsetHeight - window.innerHeight, 1);
    window.scrollTo({ top: stageTop + span * (section.arrivalZ / endZ), behavior: "smooth" });
    targetFocusY = 0; /* recentre the camera */
  });

  let targetZ = 0;
  let currentZ = 40;
  let pointerNX = 0;
  let pointerNY = 0;
  let targetFocusY = 0;

  function updateScroll() {
    const span = Math.max(driver.offsetHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max((window.scrollY - stageTop) / span, 0), 1);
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

  /* Subtle drag-free look-around parallax */
  window.addEventListener("pointermove", (event) => {
    pointerNX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerNY = (event.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* Clicking a wall card auto-scrolls the timeline so the card lands
     at the top of the viewport. Scroll still drives the camera, so we
     simply scroll the page to the offset that maps to the card's depth. */
  const FOCUS_DISTANCE = 900; /* how far in front of a card the camera stops */

  function focusEntry(entry) {
    const card = entry.object;
    const targetCamZ = Math.min(Math.max(card.position.z + FOCUS_DISTANCE, endZ), 0);
    const span = Math.max(driver.offsetHeight - window.innerHeight, 1);
    const progress = targetCamZ / endZ;
    window.scrollTo({ top: stageTop + span * progress, behavior: "smooth" });

    /* Nudge the camera down so the card sits in the upper part of the screen */
    const visibleHeight = 2 * FOCUS_DISTANCE * Math.tan(((camera.fov * Math.PI) / 180) / 2);
    targetFocusY = card.position.y - visibleHeight * 0.2;
  }

  entries.forEach((entry) => {
    entry.element.addEventListener("click", (event) => {
      if (event.target.closest("a")) return; /* links keep their normal behaviour */
      focusEntry(entry);
    });
  });

  /* Any manual navigation releases the focus offset and recenters the camera */
  const clearFocus = () => { targetFocusY = 0; };
  window.addEventListener("wheel", clearFocus, { passive: true });
  window.addEventListener("touchstart", clearFocus, { passive: true });
  window.addEventListener("keydown", clearFocus);

  /* Depth fog: fade cards in from the distance and out as they pass the camera */
  function applyFog() {
    for (const { object, element } of entries) {
      const distance = camera.position.z - object.position.z; /* positive = ahead */
      let opacity = 1;
      if (distance < 320) opacity = Math.max(distance / 320, 0);
      if (distance > 2500) opacity = Math.max(0, 1 - (distance - 2500) / 1700);
      const brightness = 0.62 + 0.38 * Math.min(distance / 2400, 1);
      element.style.opacity = opacity.toFixed(3);
      element.style.filter = `brightness(${brightness.toFixed(3)})`;
    }
  }

  function frame() {
    currentZ += (targetZ - currentZ) * 0.07;
    camera.position.z = currentZ;
    camera.position.y += (targetFocusY - camera.position.y) * 0.06;
    camera.rotation.y += (-pointerNX * 0.05 - camera.rotation.y) * 0.04;
    camera.rotation.x += (-pointerNY * 0.03 - camera.rotation.x) * 0.04;
    applyFog();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  updateScroll();
  frame();
})();

