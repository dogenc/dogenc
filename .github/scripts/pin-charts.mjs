// Run after committing the charts. Pin all five URLs to that exact snapshot.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const ref = git("rev-parse", "HEAD");
const base = "https://raw.githubusercontent.com/dogenc/dogenc/";
let readme = readFileSync("README.md", "utf8");
for (const path of ["assets/activity.svg", "assets/rhythm.svg", "assets/languages.svg",
                    "assets/koi-legend.svg", "koi/koi.gif"]) {
  git("diff", "--exit-code", "HEAD", "--", path);
  const links = [...readme.matchAll(/src="([^"]+)"/g)].map(m => m[1]).filter(url =>
    url === "./" + path || (url.startsWith(base) && url.endsWith("/" + path)));
  if (links.length !== 1) throw new Error("Bildlink fehlt oder ist doppelt: " + path);
  readme = readme.replace('src="' + links[0] + '"', 'src="' + base + ref + '/' + path + '"');
}
writeFileSync("README.md", readme);
