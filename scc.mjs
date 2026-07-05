// Largest strongly connected components of a madge graph (Kosaraju).
// Usage: node scc.mjs graphs/webpack.json
import { readFileSync } from 'node:fs';

const graph = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const nodes = new Set(Object.keys(graph));
for (const deps of Object.values(graph)) for (const d of deps) nodes.add(d);

const adj = {}, radj = {};
for (const n of nodes) { adj[n] = []; radj[n] = []; }
for (const [f, deps] of Object.entries(graph)) {
  for (const d of deps) { adj[f].push(d); radj[d].push(f); }
}

const order = [], seen = new Set();
for (const start of nodes) {
  if (seen.has(start)) continue;
  const stack = [[start, 0]];
  seen.add(start);
  while (stack.length) {
    const top = stack[stack.length - 1];
    if (top[1] < adj[top[0]].length) {
      const v = adj[top[0]][top[1]++];
      if (!seen.has(v)) { seen.add(v); stack.push([v, 0]); }
    } else {
      order.push(top[0]);
      stack.pop();
    }
  }
}

const comp = new Map();
const sizes = [];
for (let i = order.length - 1; i >= 0; i--) {
  const start = order[i];
  if (comp.has(start)) continue;
  const id = sizes.length;
  comp.set(start, id);
  let size = 1;
  const stack = [start];
  while (stack.length) {
    const u = stack.pop();
    for (const v of radj[u]) {
      if (!comp.has(v)) { comp.set(v, id); stack.push(v); size++; }
    }
  }
  sizes.push(size);
}

sizes.sort((a, b) => b - a);
console.log(`files: ${nodes.size}`);
console.log(`largest strongly connected components: ${sizes.slice(0, 5).join(', ')}`);
