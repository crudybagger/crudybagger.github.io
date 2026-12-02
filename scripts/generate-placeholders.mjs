#!/usr/bin/env node
/* ============================================================
   Placeholder art generator — scripts/generate-placeholders.mjs

   Regenerates the themed placeholder SVGs shown in the project
   browser windows while LIVE_PREVIEWS is off (see index.js).
   Numbers, names, descriptions and tags are read straight out
   of index.js so the placeholders always match the live site.

   Usage:  node scripts/generate-placeholders.mjs
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "assets", "img", "placeholders");

/* ---- project data, pulled live from index.js ---- */

const source = readFileSync(join(ROOT, "index.js"), "utf8");
const match = source.match(/const projects = (\[[\s\S]*?\]);/);
if (!match) {
  console.error("Could not find the projects array in index.js");
  process.exit(1);
}
const projects = new Function(`return ${match[1]}`)();

/* ---- per-project motifs: hand-drawn, centred on (0,0), ~40px across ---- */

const ICONS = {
  /* neural network: inputs -> hidden layer -> output */
  "01-neuroevolution-flappy-bird": `
    <path d="M-14 -9 L0 -13 M-14 -9 L0 0 M-14 -9 L0 13 M-14 9 L0 -13 M-14 9 L0 0 M-14 9 L0 13 M0 -13 L15 0 M0 0 L15 0 M0 13 L15 0" stroke="rgba(103,168,255,0.4)" stroke-width="1.4"/>
    <circle cx="-14" cy="-9" r="3" fill="#64f3c8"/><circle cx="-14" cy="9" r="3" fill="#64f3c8"/>
    <circle cx="0" cy="-13" r="3" fill="#67a8ff"/><circle cx="0" cy="0" r="3" fill="#67a8ff"/><circle cx="0" cy="13" r="3" fill="#67a8ff"/>
    <circle cx="15" cy="0" r="3.6" fill="#64f3c8"/>`,

  /* clipboard with checklist rows */
  "02-todo-challenge-frontend": `
    <rect x="-12" y="-16" width="24" height="33" rx="5" fill="rgba(103,168,255,0.06)" stroke="url(#accent)" stroke-width="1.6"/>
    <rect x="-5" y="-19" width="10" height="6" rx="2" fill="#0b1022" stroke="url(#accent)" stroke-width="1.6"/>
    <g stroke="#64f3c8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M-7 -6 l2.4 2.6 4.6 -5.2"/><path d="M-7 1.5 l2.4 2.6 4.6 -5.2"/><path d="M-7 9 l2.4 2.6 4.6 -5.2"/>
    </g>
    <g stroke="rgba(167,180,214,0.55)" stroke-width="1.6" stroke-linecap="round">
      <path d="M3 -6 h6"/><path d="M3 1.5 h6"/><path d="M3 9 h6"/>
    </g>`,

  /* highlighter pen over a swiped line */
  "08-highlighter": `
    <g transform="rotate(38)">
      <rect x="-6" y="-16" width="12" height="22" rx="2.5" fill="rgba(103,168,255,0.08)" stroke="url(#accent)" stroke-width="1.6"/>
      <path d="M-6 6 L6 6 L0 16 Z" fill="#64f3c8" opacity="0.85"/>
    </g>
    <path d="M-16 20 H16" stroke="#64f3c8" stroke-width="5" stroke-linecap="round" opacity="0.35"/>`,

  /* three chained blocks */
  "09-blockchain": `
    <g stroke="url(#accent)" stroke-width="1.6" fill="rgba(103,168,255,0.06)">
      <rect x="-21" y="-17" width="17" height="17" rx="4"/>
      <rect x="4" y="-17" width="17" height="17" rx="4"/>
      <rect x="-8.5" y="4" width="17" height="17" rx="4"/>
    </g>
    <g stroke="rgba(100,243,200,0.6)" stroke-width="1.4" stroke-dasharray="3 3" fill="none">
      <path d="M-4 -8.5 H4"/><path d="M12.5 0 L3 4"/><path d="M-12.5 0 L-3 4"/>
    </g>`,

  /* cat face with whiskers */
  "10-find-the-cat": `
    <g stroke="url(#accent)" stroke-width="1.7" fill="rgba(103,168,255,0.06)" stroke-linejoin="round">
      <path d="M-10 -4 L-12 -16 L-2 -10 Z"/><path d="M10 -4 L12 -16 L2 -10 Z"/>
      <circle cx="0" cy="1" r="11.5"/>
    </g>
    <g fill="#64f3c8">
      <circle cx="-4.5" cy="-1" r="1.6"/><circle cx="4.5" cy="-1" r="1.6"/><path d="M-1.4 3.4 L1.4 3.4 L0 5.2 Z"/>
    </g>
    <g stroke="rgba(167,180,214,0.6)" stroke-width="1.2" stroke-linecap="round">
      <path d="M-11 5.5 h-7"/><path d="M-11 9 h-6"/><path d="M11 5.5 h7"/><path d="M11 9 h6"/>
    </g>`,

  /* 15-puzzle: 3x3 grid, one tile sliding out of its slot */
  "11-sequence-game": `
    <g fill="rgba(103,168,255,0.28)">
      <rect x="-18" y="-18" width="10" height="10" rx="2.5"/><rect x="-5" y="-18" width="10" height="10" rx="2.5"/>
      <rect x="-18" y="-5" width="10" height="10" rx="2.5"/><rect x="-5" y="-5" width="10" height="10" rx="2.5"/><rect x="8" y="-5" width="10" height="10" rx="2.5"/>
      <rect x="-18" y="8" width="10" height="10" rx="2.5"/><rect x="-5" y="8" width="10" height="10" rx="2.5"/><rect x="8" y="8" width="10" height="10" rx="2.5"/>
    </g>
    <rect x="8" y="-18" width="10" height="10" rx="2.5" fill="none" stroke="rgba(167,180,214,0.5)" stroke-width="1.2" stroke-dasharray="3 3"/>
    <rect x="17" y="-27" width="10" height="10" rx="2.5" fill="rgba(100,243,200,0.14)" stroke="#64f3c8" stroke-width="1.4"/>`
};

/* generic fallback motif: code brackets */
const ICON_FALLBACK = `
  <g stroke="url(#accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M-6 -12 L-16 0 L-6 12"/><path d="M6 -12 L16 0 L6 12"/><path d="M2 -14 L-2 14"/>
  </g>`;

/* ---- helpers ---- */

const esc = (text) => String(text)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* greedy word wrap for the description line(s) */
const wrap = (text, maxChars) => {
  const lines = [];
  let line = "";
  for (const word of String(text).split(" ")) {
    if (line && line.length + 1 + word.length > maxChars) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
};

/* one row of centred tag pills */
const tagPills = (tags) => {
  const charWidth = 6.6; /* 11px Inter, weight 600 */
  const padX = 11;
  const gap = 8;
  const height = 24;
  const y = 192;
  const widths = tags.map((tag) => Math.round(tag.length * charWidth + padX * 2));
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * (tags.length - 1);
  let x = (420 - total) / 2;

  return tags.map((tag, i) => {
    const width = widths[i];
    const pill = `
    <rect x="${x.toFixed(1)}" y="${y}" width="${width}" height="${height}" rx="${height / 2}" fill="rgba(103,168,255,0.08)" stroke="rgba(100,243,200,0.35)" stroke-width="1"/>
    <text x="${(x + width / 2).toFixed(1)}" y="${(y + height / 2 + 4).toFixed(1)}" text-anchor="middle" font-family="'Inter',system-ui,sans-serif" font-size="11" letter-spacing="0.4" fill="#a7b4d6">${esc(tag)}</text>`;
    x += width + gap;
    return pill;
  }).join("");
};

/* ---- the SVG template ---- */

const buildSvg = (project, num, slug) => {
  const icon = ICONS[`${num}-${slug}`] || ICON_FALLBACK;
  const descLines = wrap(project.description, 46);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300" role="img" aria-label="Placeholder preview for ${esc(project.name)}: ${esc(project.description)}">
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#64f3c8"/>
      <stop offset="1" stop-color="#67a8ff"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0" stop-color="#67a8ff" stop-opacity="0.16"/>
      <stop offset="0.55" stop-color="#0b1022" stop-opacity="0"/>
      <stop offset="1" stop-color="#05070f" stop-opacity="0.6"/>
    </radialGradient>
    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(103,168,255,0.07)" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="420" height="300" fill="#0b1022"/>
  <rect width="420" height="300" fill="url(#grid)"/>
  <rect width="420" height="300" fill="url(#glow)"/>

  <!-- ghost project number watermark -->
  <text x="210" y="150" text-anchor="middle" dominant-baseline="middle"
        font-family="'Space Grotesk','Inter',system-ui,sans-serif" font-size="190" font-weight="700"
        fill="rgba(103,168,255,0.07)">${num}</text>

  <!-- project motif -->
  <g transform="translate(210 58)">${icon}
  </g>

  <!-- project name -->
  <text x="210" y="110" text-anchor="middle"
        font-family="'Space Grotesk','Inter',system-ui,sans-serif" font-size="21" font-weight="700"
        fill="#eef3ff">${esc(project.name)}</text>
  <rect x="185" y="120" width="50" height="3" rx="1.5" fill="url(#accent)"/>

  <!-- description -->
  ${descLines.map((line, i) => `<text x="210" y="${147 + i * 19}" text-anchor="middle" font-family="'Inter',system-ui,sans-serif" font-size="13" fill="#a7b4d6">${esc(line)}</text>`).join("\n  ")}

  <!-- tags -->
${tagPills(project.tags)}

  <!-- status label -->
  <text x="210" y="262" text-anchor="middle"
        font-family="'Inter',system-ui,sans-serif" font-size="11" letter-spacing="3"
        fill="#64f3c8">LIVE PREVIEW PAUSED</text>
</svg>
`;
};

/* ---- run ---- */

mkdirSync(OUT_DIR, { recursive: true });

let count = 0;
projects.forEach((project, index) => {
  if (!project.demo) return; /* placeholders only replace live-preview windows */
  const num = String(index + 1).padStart(2, "0");
  const slug = slugify(project.name);
  const file = join(OUT_DIR, `${num}-${slug}.svg`);
  writeFileSync(file, buildSvg(project, num, slug), "utf8");
  console.log(`wrote assets/img/placeholders/${num}-${slug}.svg`);
  count += 1;
});

console.log(`\n${count} placeholder SVG(s) generated in assets/img/placeholders/`);

