# propagation-cost-demo

Companion repo for the blog post
[Propagation Cost: The Number That Measured Mozilla's Rewrite](https://kmaxat.com/blog/propagation-cost.html).

Propagation cost is the density of a codebase's visibility matrix: the share of
file pairs where a change to one file can reach the other through some chain of
dependencies (a file always reaches itself). It was introduced by MacCormack,
Rusnak & Baldwin, ["Exploring the Structure of Complex Software Designs"](https://www.hbs.edu/ris/Publication%20Files/05-016.pdf),
*Management Science* 52(7), 2006, where it measured Mozilla's 1998 redesign:
17.35% before, 2.78% after.

This repo computes the same metric for JS/TS codebases using
[madge](https://github.com/pahen/madge) import graphs instead of C call graphs.

## Usage

```sh
npm test             # sanity tests for the metric itself
node analyze.mjs     # clone pinned repos, extract graphs, compute results.json
```

`analyze.mjs` shallow-clones every entry of `repos.json` at its pinned ref into
`repos/`, runs madge on the listed source directory, writes the raw dependency
graph to `graphs/<name>.json`, and the computed numbers to `results.json`.
To measure your own repo, add one line to `repos.json`.

Two supporting checks used in the post:

```sh
node scc.mjs graphs/webpack.json          # largest strongly connected components
cd repos/webpack-webpack && npx madge --circular --extensions js lib   # cycle count
```

## Results (July 2026)

| Codebase | Release | Files | Imports | Propagation cost |
|---|---|---:|---:|---:|
| vue runtime-core | v3.5.13 | 65 | 436 | 95.46% |
| webpack | v5.99.9 | 620 | 2,278 | 66.11% |
| mmi-demo broken/ | main | 8 | 16 | 57.81% |
| mmi-demo fixed/ | main | 8 | 10 | 46.88% |
| express | v5.1.0 | 6 | 6 | 38.89% |
| redux | v5.0.1 | 17 | 38 | 22.84% |
| moment | 2.30.1 | 446 | 1,079 | 20.59% |
| chalk | v5.4.1 | 10 | 7 | 19.00% |
| fastify | v5.4.0 | 28 | 74 | 17.09% |
| axios | v1.10.0 | 61 | 142 | 13.33% |
| eslint | v9.0.0 | 378 | 630 | 4.75% |

Caveats (covered in the post): the number is only comparable between codebases
of similar size measured the same way; madge sees static imports, not function
calls or dependency injection; and measuring one cohesive package of a monorepo
(vue runtime-core here) reports on the inside of a module, not a system.
