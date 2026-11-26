/**
 * Copies every `.env.example` in apps/ and services/ to `.env` (skipping ones that already exist).
 * Run with: npm run setup
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const group of ["services", "apps"]) {
  for (const name of fs.readdirSync(path.join(root, group))) {
    const dir = path.join(root, group, name);
    const example = path.join(dir, ".env.example");
    const target = path.join(dir, ".env");
    if (!fs.existsSync(example)) continue;
    if (fs.existsSync(target)) {
      console.log(`skip    ${group}/${name}/.env (already exists)`);
      continue;
    }
    fs.copyFileSync(example, target);
    console.log(`created ${group}/${name}/.env`);
  }
}
