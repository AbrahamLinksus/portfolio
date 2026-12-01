// Quick safety check for the site. Run it before every push:   node tools/check.mjs
// Needs Node 22 or newer. No packages to install.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "../site");
const read = (path) => readFileSync(join(site, path), "utf8");
const problems = [];
const check = (ok, message) => ok || problems.push(message);

const scripts = ["content.js", ...readdirSync(join(site, "js")).map((f) => `js/${f}`)];
const html = read("index.html");

// every script parses, and every import points at something that exists
const exportsOf = (path) => [...read(path).matchAll(/^export (?:const|let|function) ([\w$]+)/gm)].map((m) => m[1]);
for (const file of scripts) {
  const code = read(file);
  const parsed = spawnSync(process.execPath, ["--check", "--input-type=module"], { input: code, encoding: "utf8" });
  check(parsed.status === 0, `${file} does not parse:\n${parsed.stderr}`);
  for (const [, names, from] of code.matchAll(/^import (?:\{([^}]*)\} from )?"(\.[^"]+)";/gm)) {
    const target = join(dirname(file), from).replaceAll("\\", "/");
    if (!existsSync(join(site, target))) { problems.push(`${file} imports a missing file: ${from}`); continue; }
    for (const name of (names ?? "").split(",").map((n) => n.trim().split(" as ")[0]).filter(Boolean))
      check(exportsOf(target).includes(name), `${file} imports "${name}", which ${target} does not export`);
  }
  check(html.includes(`<link rel="modulepreload" href="${file}">`), `index.html has no modulepreload line for ${file}`);
}

// everything the page and stylesheets point at is really there
for (const [, path] of html.matchAll(/(?:src|href)="((?:css|js|images)\/[^"]+|content\.js)"/g))
  check(existsSync(join(site, path)), `index.html points at a missing file: ${path}`);
for (const file of readdirSync(join(site, "css")))
  check(html.includes(`href="css/${file}"`), `css/${file} is not linked from index.html`);

// every element the scripts look up by id exists in the page or is made by a script
const code = scripts.map(read).join("\n");
for (const [, id] of code.matchAll(/\$\("#([\w-]+)[ "]/g))
  check(html.includes(`id="${id}"`) || code.includes(`id="${id}"`), `no element has the id "${id}"`);

// content.js is consistent with itself and with the drawings and the skill map
const { CONTENT: C } = await import(pathToFileURL(join(site, "content.js")));
const { CORTEX_DATA: map } = await import(pathToFileURL(join(site, "js/cortex-data.js")));
const slugs = C.projects.map((p) => p.slug);
check(new Set(slugs).size === slugs.length, "two projects share a slug");
for (const [list, items] of Object.entries({ roles: C.roles, chain: C.chain, experience: C.experience }))
  for (const item of items.filter((i) => i.project)) check(slugs.includes(item.project), `${list} mentions an unknown project: ${item.project}`);
const roleIds = new Set(Object.values(map.regions).flatMap((r) => r.roles));
for (const id of roleIds) check(C.roles.some((r) => r.id === id && r.title), `content.js needs a role with id "${id}" and a title`);
const neurons = new Set(map.neurons.map((n) => n.name));
for (const group of C.skillGroups)
  for (const skill of group.skills) {
    check(neurons.has(skill.name), `skill "${skill.name}" is not on the skill map (js/cortex-data.js)`);
    check(["Advanced", "Comfortable", "Learning"].includes(skill.level), `skill "${skill.name}" has an unknown level: ${skill.level}`);
  }
const pictures = [
  ...C.activities.flatMap((a) => [a.photo, ...(a.more ?? [])]),
  ...C.projects.flatMap((p) => p.exhibits.map((x) => x.src)),
];
for (const path of pictures) check(existsSync(join(site, path)), `content.js points at a missing picture: ${path}`);

// text that is written twice for link previews stays the same
const meta = (name) => html.match(new RegExp(`(?:name|property)="${name}" content="([^"]*)"`))?.[1];
check(meta("description") === meta("og:description"), "the description and og:description in index.html differ");
check(html.includes(`<title>${C.name} · Portfolio</title>`), "the <title> in index.html does not match the name in content.js");

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${scripts.length} scripts, ${slugs.length} projects and ${pictures.length} pictures look right`);
