// The static export writes segment prefetch files as `__next.$d$lang/__PAGE__.txt`,
// but the router requests `__next.$d$lang.__PAGE__.txt` (slashes become dots).
// Rename nested files to the flat name the router asks for, so prefetches stop 404-ing.
import { readdirSync, renameSync, rmdirSync, statSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] ?? "out";
let moved = 0;

function flatten(dir, prefix, root) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) flatten(p, `${prefix}.${name}`, root);
    else { renameSync(p, join(root, `${prefix}.${name}`)); moved++; }
  }
  rmdirSync(dir);
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) flatten(p, name, dir);
    else walk(p);
  }
}

walk(out);
// self-check: no segment directories may remain
const left = [];
(function check(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) (name.startsWith("__next.") ? left.push(p) : check(p));
  }
})(out);
if (left.length) { console.error("flatten-segments: still nested:", left); process.exit(1); }
console.log(`flatten-segments: ${moved} files renamed`);
