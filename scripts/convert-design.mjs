// Converts the Claude Design export (design/*.dc.html) into static fragments for Astro.
// Re-run with `npm run convert` after re-exporting the design.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const PAGES = { Main: '', Programacion: 'programacion', Fotografia: 'fotografia', Marketing: 'marketing', Diseno: 'diseno' };
const route = (name) => (PAGES[name] ? `/${PAGES[name]}/` : '/');
const OUT = 'src/generated';
mkdirSync(OUT, { recursive: true });

const between = (s, a, b) => {
  const i = s.indexOf(a);
  if (i < 0) throw new Error(`missing ${a}`);
  return s.slice(i + a.length, s.indexOf(b, i + a.length));
};

const cssLines = new Set();
const css = [];

for (const name of Object.keys(PAGES)) {
  const src = readFileSync(`design/${name}.dc.html`, 'utf8');

  for (const line of between(src, '<style>', '</style>').split('\n')) {
    if (line.trim() && !cssLines.has(line)) { cssLines.add(line); css.push(line); }
  }

  const script = between(src, 'data-dc-script', '</script>');
  const data = script.match(/this\._P=(\[[\s\S]*?\])\);/);
  const projects = data ? JSON.parse(data[1]) : [];

  let html = between(src, '</helmet>', '</x-dc>');
  // A missing directive would leave a {{ }} hole in the page: fail loudly instead.
  const known = /\{\{\s*(rootRef|menuStr|toggleMenu|menu|false|true|hasOpen|close|(open|row|pick|is)\d+|m\.\w+|x\.\w+)\s*\}\}/;
  for (const hole of html.match(/\{\{[^}]*\}\}/g) || []) {
    if (!known.test(hole)) throw new Error(`${name}: unknown template hole ${hole}`);
  }

  html = html
    .replace(/\s+hint-[\w-]+="[^"]*"/g, '')
    .replace(/\sref="\{\{ rootRef \}\}"/, ' data-root=""')
    .replace(/aria-expanded="\{\{ menuStr \}\}"/g, 'aria-expanded="false"')
    .replace(/onClick="\{\{ (\w+) \}\}"/g, 'data-on="$1"')
    .replace(/<sc-if value="\{\{ (\w+) \}\}">/g, '<div data-if="$1" hidden>')
    .replace(/<\/sc-if>/g, '</div>')
    .replace(/<sc-for list="\{\{ m\.meta \}\}" as="x">([\s\S]*?)<\/sc-for>/g, (_, row) =>
      `<template data-meta>${row.replace(/\{\{ x\.(\w+) \}\}/g, '<span data-x="$1"></span>')}</template>`)
    .replace(/\{\{ m\.(\w+) \}\}/g, '<span data-m="$1"></span>')
    .replace(/href="(\w+)\.dc\.html"/g, (_, n) => `href="${route(n)}"`)
    .trim();

  const left = html.match(/\{\{[^}]*\}\}|<sc-|<dc-/);
  if (left) throw new Error(`${name}: unconverted template syntax ${left[0]}`);

  const slug = PAGES[name] || 'index';
  writeFileSync(`${OUT}/${slug}.html`, html);
  writeFileSync(`${OUT}/${slug}.json`, JSON.stringify({ title: between(src, '<title>', '</title>'), projects }, null, 2));
  console.log(`${name} -> ${slug} (${projects.length} projects)`);
}

// The fixed colour layer may only show through sections that are on screen (site.js sets data-vis).
const bgRule = '[data-live] [data-bg]{background-color:transparent!important}';
const out = css.join('\n');
if (!out.includes(bgRule)) throw new Error('background crossfade rule changed in the design: update convert-design.mjs');
writeFileSync(`${OUT}/site.css`, out.replace(bgRule, '[data-live] [data-bg][data-vis]{background-color:transparent!important}') + '\n');
