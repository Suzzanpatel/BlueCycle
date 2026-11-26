import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Absolute path to the uploads folder (services/citizen-api/uploads), created on startup. */
export const UPLOAD_DIR = path.resolve(here, "../../uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
