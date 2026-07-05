// Propagation cost of a dependency graph (MacCormack, Rusnak & Baldwin 2006).
//
// The visibility matrix V = sum of A^k for k = 0..n (binarized): V[i][j] = 1
// when a change to j can reach i through some chain of dependencies. The k = 0
// term puts every file in its own reachable set. Propagation cost is the
// density of V: visible pairs / n^2.

export function propagationCost(graph) {
  const ids = new Map();
  const idOf = (name) => {
    if (!ids.has(name)) ids.set(name, ids.size);
    return ids.get(name);
  };
  for (const [file, deps] of Object.entries(graph)) {
    idOf(file);
    for (const d of deps) idOf(d);
  }
  const n = ids.size;
  const adj = Array.from({ length: n }, () => []);
  for (const [file, deps] of Object.entries(graph)) {
    for (const d of deps) adj[idOf(file)].push(idOf(d));
  }

  let visible = 0;
  const fanOut = new Array(n); // |reachable set| per file, incl. self
  const seen = new Uint32Array(n); // BFS stamp, avoids reallocating
  const queue = new Uint32Array(n);
  for (let s = 0; s < n; s++) {
    const stamp = s + 1;
    let head = 0, tail = 0, count = 0;
    seen[s] = stamp;
    queue[tail++] = s;
    while (head < tail) {
      const u = queue[head++];
      count++;
      for (const v of adj[u]) {
        if (seen[v] !== stamp) {
          seen[v] = stamp;
          queue[tail++] = v;
        }
      }
    }
    fanOut[s] = count;
    visible += count;
  }

  const names = [...ids.keys()];
  return { n, visible, pc: visible / (n * n), fanOut, names };
}
