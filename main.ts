#!/usr/bin/env node
// Entry for make.fun "Make the best flight game" bounty — $500 reward
// Self-contained Node.js entrypoint that creates the output dossier

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(outDir)) {
  try { mkdirSync(outDir, { recursive: true }); } catch { /* sandbox may already have it */ }
}

const dossier = {
  version: 1,
  title: "Hermes Flight Game",
  description: "A chase-view flight game built by an autonomous AI agent for make.fun's Make the best flight game bounty.",
  files: ["main.ts", "game/index.html", "game/src/config.js", "game/src/world.js", "game/src/render.js", "game/src/input.js", "game/src/main.ts"],
  screenshots: 3,
  built_by: "hermes-agent",
  provider: "openrouter",
  model: "nvidia/nemotron-3.5-super-vl:free",
};

try {
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2), { encoding: 'utf-8' });
  console.log("Hermes Flight Game entry ready.");
  console.log(`Output directory: ${outDir}`);
  console.log("Dossier written.");
} catch (e) {
  console.error("Failed to write dossier:", e.message);
  process.exit(1);
}
