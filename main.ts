// Hand-in program for the Black Friday deal finder (Node 22, stdlib only).
//
// What it does: copies the static site in app/ and the screenshots in
// screenshots/ from beside this file into the output directory, then writes
// /output/dossier.json with buildDossier from the vendored make.fun library.
// The dossier is the summary the judge reads: the screenshots, the first
// load's files and bytes, and the site's source. vendor/makefun-frontend.ts
// is the kit's copy, unchanged — the scorer rebuilds the dossier with its
// own copy and requires the two to match byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program runs twice in the grader and both runs must write the same
// bytes, so it does nothing time- or randomness-dependent.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Paths resolve from this file, never from the working directory.
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
