const header = document.querySelector(".site-header");
const menuButton = header.querySelector(".menu-button");
const links = [...header.querySelectorAll(".nav-links a")];
const sections = links.map(link => document.querySelector(link.hash));
const small = matchMedia("(max-width: 760px)");

function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
document.addEventListener("click", event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
small.addEventListener("change", () => setMenu(false));

let current = -1;
function markSection() {
  header.classList.toggle("scrolled", window.scrollY > 20);
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= header.offsetHeight + 64);
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    index = sections.length - 1;
  }
  if (index === current) return;
  links[current]?.removeAttribute("aria-current");
  links[index]?.setAttribute("aria-current", "location");
  current = index;
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

// One ordered list serves both the illustrated selection and the complete index.
const projects = document.getElementById("projects");
const projectHeading = projects.querySelector("h2 span");
const toggles = projects.querySelectorAll(".switch-projects");
const total = projects.querySelectorAll(".project").length;

function showProjects(all) {
  projects.classList.toggle("showcase", !all);
  projectHeading.textContent = all ? "All projects" : "Featured projects";
  toggles.forEach(toggle => {
    toggle.setAttribute("aria-expanded", String(all));
    const compact = small.matches && !toggle.classList.contains("mobile-switch");
    toggle.querySelector("span").textContent = all
      ? "Show featured"
      : compact ? `View all ${total}` : `View all ${total} projects`;
  });
}
showProjects(false);
toggles.forEach(toggle => {
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    const expand = projects.classList.contains("showcase");
    showProjects(expand);
    if (toggle.classList.contains("mobile-switch")) {
      // Continue where the three illustrated cards ended.
      const target = expand ? projects.querySelector(".project:not(.featured)") : toggles[0];
      if (expand) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  });
});
small.addEventListener("change", () => showProjects(!projects.classList.contains("showcase")));

const copy = document.querySelector(".copy");
if (navigator.clipboard?.writeText) {
  const message = document.querySelector(".email [role=status]");
  const address = document.getElementById("address");
  const symbol = copy.querySelector("use");
  let reset;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      symbol.setAttribute("href", "#check");
      message.textContent = "Copied!";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      message.textContent = "Email selected. Copy it manually.";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      symbol.setAttribute("href", "#copy");
      message.textContent = "";
    }, 2500);
  });
}
