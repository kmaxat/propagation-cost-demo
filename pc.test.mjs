import test from 'node:test';
import assert from 'node:assert/strict';
import { propagationCost } from './pc.mjs';

// Hand-computed: a→b→c, d isolated.
// Reachable sets (incl. self, k=0 term of the visibility matrix):
// a:{a,b,c} b:{b,c} c:{c} d:{d} → 3+2+1+1 = 7 visible pairs of 16.
test('chain plus isolated node', () => {
  const g = { a: ['b'], b: ['c'], c: [], d: [] };
  const r = propagationCost(g);
  assert.equal(r.n, 4);
  assert.equal(r.visible, 7);
  assert.equal(r.pc, 7 / 16);
});

// Cycle: a→b→a, c isolated. a:{a,b} b:{a,b} c:{c} → 5 of 9.
test('two-node cycle', () => {
  const g = { a: ['b'], b: ['a'], c: [] };
  const r = propagationCost(g);
  assert.equal(r.visible, 5);
  assert.equal(r.pc, 5 / 9);
});

// Fully connected triangle cycle: everything reaches everything → PC = 1.
test('full cycle is fully visible', () => {
  const g = { a: ['b'], b: ['c'], c: ['a'] };
  assert.equal(propagationCost(g).pc, 1);
});

// Edges to unknown targets (madge sometimes emits deps outside the analyzed set)
// must be counted as nodes, not crash.
test('dep target missing from keys is treated as a node', () => {
  const g = { a: ['b'] }; // b has no key
  const r = propagationCost(g);
  assert.equal(r.n, 2);
  assert.equal(r.visible, 3); // a:{a,b} b:{b}
});
