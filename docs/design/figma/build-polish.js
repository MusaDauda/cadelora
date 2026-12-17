// Build a per-batch Figma code payload: trim helpers by dependency + filter icons/logos + minify.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const dir = __dirname;
const libSrc = fs.readFileSync(path.join(dir, 'polish-03-05-lib.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const logoAll = JSON.parse(fs.readFileSync(path.join(dir, '..', 'logos', 'logo-paths.json'), 'utf8'));

// split lib into top-level blocks
const parts = libSrc.split(/\n(?=(?:function\s+[A-Za-z_$][\w$]*\s*\(|var\s+[A-Za-z_$][\w$]*\s*=))/);
const blocks = [];
for (const p of parts) {
  const m = p.match(/^(?:function\s+([A-Za-z_$][\w$]*)|var\s+([A-Za-z_$][\w$]*))/);
  if (!m) continue;
  blocks.push({ name: m[1] || m[2], src: p.trim() });
}
const byName = {};
for (const b of blocks) byName[b.name] = b;

function build(batchFile, outFile) {
  const batch = fs.readFileSync(batchFile, 'utf8');
  const included = new Set(['C', 'STATUS', 'FONT', 'ICONS', 'hex', 'mix', 'solidFill', 'loadFonts', 'T', 'rect', 'card', 'hline', 'vline', 'circle', 'svgIcon']);
  // seed: any block name referenced in batch
  for (const b of blocks) {
    if (new RegExp('(^|[^A-Za-z0-9_$])' + b.name + '([^A-Za-z0-9_$]|$)').test(batch)) included.add(b.name);
  }
  // closure
  let changed = true;
  while (changed) {
    changed = false;
    for (const name of Array.from(included)) {
      const b = byName[name];
      if (!b) continue;
      for (const other of blocks) {
        if (included.has(other.name)) continue;
        if (new RegExp('(^|[^A-Za-z0-9_$])' + other.name + '([^A-Za-z0-9_$]|$)').test(b.src)) { included.add(other.name); changed = true; }
      }
    }
  }
  let src = blocks.filter(b => included.has(b.name)).map(b => b.src).join('\n');
  // filter ICONS entries
  const iconsMatch = src.match(/var ICONS = \{([\s\S]*?)\n\};/);
  if (iconsMatch) {
    const entries = iconsMatch[1].split(/\n(?=\s*'[^']+':)/).map(s => s.trim()).filter(Boolean);
    const usedText = src + '\n' + batch;
    const kept = entries.filter(e => {
      const key = e.match(/^'([^']+)'/)[1];
      return usedText.indexOf("'" + key + "'") !== -1 || usedText.indexOf('"' + key + '"') !== -1;
    });
    const newIcons = 'var ICONS = {\n' + kept.join('\n') + '\n};';
    src = src.replace(/var ICONS = \{[\s\S]*?\n\};/, newIcons);
  }
  // filter LOGO_PATHS
  const usedText = src + '\n' + batch;
  const logos = {};
  for (const k of Object.keys(logoAll)) {
    if (usedText.indexOf("'" + k + "'") !== -1 || usedText.indexOf('"' + k + '"') !== -1) logos[k] = logoAll[k];
  }
  const logoDecl = 'var LOGO_PATHS = ' + JSON.stringify(logos) + ';';
  const combined = src + '\n' + logoDecl + '\n' + batch;
  const outAbs = path.resolve(outFile);
  fs.writeFileSync(outAbs + '.raw.js', combined);
  execSync('npx --no-install esbuild "' + outAbs + '.raw.js" --minify --target=esnext --outfile="' + outAbs + '" --log-level=error', { stdio: 'inherit' });
  const size = fs.statSync(outAbs).size;
  console.log(path.basename(batchFile), '->', path.basename(outFile), size, 'chars, helpers:', Array.from(included).length, 'icons:', logos ? Object.keys(logos).length : 0);
  return size;
}

const batchFile = process.argv[2];
const outFile = process.argv[3];
build(batchFile, outFile);
