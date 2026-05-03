#!/usr/bin/env node
// One-time setup, idempotent. Triggered by `npm install` (postinstall) or `npm run setup`.
//
// Steps (each skipped if already done):
//   1. Create backend/.venv
//   2. pip install backend/requirements.txt
//   3. npm install in frontend/
//   4. Seed backend/data/concord_pd_dummy_data.db
//
// Use `npm run seed` to force-regenerate the database.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

const run = (file, args, opts = {}) => {
  console.log(`› ${file} ${args.join(" ")}`);
  const r = spawnSync(file, args, { stdio: "inherit", cwd: root, ...opts });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const venvPython = join(root, "backend", ".venv", "bin", "python");
const venvPip = join(root, "backend", ".venv", "bin", "pip");
const frontendNodeModules = join(root, "frontend", "node_modules");
const dbPath = join(root, "backend", "data", "concord_pd_dummy_data.db");
const pythonBin = process.env.PYTHON || "python3";

console.log("\n— Concord PD setup —");

if (existsSync(venvPython)) {
  console.log("✓ backend/.venv exists");
} else {
  console.log("· creating backend/.venv");
  run(pythonBin, ["-m", "venv", "backend/.venv"]);
}

console.log("· installing backend Python dependencies");
run(venvPip, ["install", "--quiet", "--upgrade", "pip"]);
run(venvPip, ["install", "--quiet", "-r", "backend/requirements.txt"]);

if (existsSync(frontendNodeModules)) {
  console.log("✓ frontend/node_modules exists");
} else {
  console.log("· installing frontend npm dependencies");
  run("npm", ["install", "--no-audit", "--no-fund"], { cwd: join(root, "frontend") });
}

if (existsSync(dbPath)) {
  console.log("✓ backend/data/concord_pd_dummy_data.db exists (run `npm run seed` to reset)");
} else {
  console.log("· seeding database");
  run(venvPython, ["-m", "seed", "--reset"], { cwd: join(root, "backend") });
}

console.log("\n✓ Setup complete. Next: `npm run dev`\n");
