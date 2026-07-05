// Clones each repo at its pinned ref, extracts the file dependency graph with
// madge, computes propagation cost, and writes graphs/ and results.json.
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { propagationCost } from './pc.mjs';

const root = new URL('.', import.meta.url).pathname;
const reposDir = join(root, 'repos');
const graphsDir = join(root, 'graphs');
mkdirSync(reposDir, { recursive: true });
mkdirSync(graphsDir, { recursive: true });

const targets = JSON.parse(readFileSync(join(root, 'repos.json'), 'utf8'));
const results = [];

for (const t of targets) {
  try {
    analyze(t);
  } catch (err) {
    console.error(`FAILED ${t.name}: ${err.message}`);
  }
}

function analyze(t) {
  const dir = join(reposDir, `${t.name}-${t.repo.split('/').pop().replace('.git', '')}`);
  if (!existsSync(dir)) {
    console.error(`cloning ${t.repo} @ ${t.ref}`);
    execFileSync('git', ['-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1', '--branch', t.ref, t.repo, dir]);
  }
  const sha = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim();

  console.error(`madge ${t.name} (${t.src})`);
  const graphFile = join(graphsDir, `${t.name}.json`);
  execSync(
    `npx --yes madge --json --extensions js,mjs,cjs,ts,tsx '${t.src}' > '${graphFile}'`,
    { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] },
  );
  const graph = JSON.parse(readFileSync(graphFile, 'utf8'));

  const { n, visible, pc, fanOut } = propagationCost(graph);
  const edges = Object.values(graph).reduce((s, d) => s + d.length, 0);
  results.push({
    name: t.name, ref: t.ref, sha, src: t.src,
    files: n, edges, visible, pc: +pc.toFixed(4),
    maxFanOut: Math.max(...fanOut),
  });
  console.error(`  files=${n} edges=${edges} pc=${(pc * 100).toFixed(2)}%`);
}

results.sort((a, b) => a.files - b.files);
writeFileSync(join(root, 'results.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
