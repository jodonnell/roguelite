/*
 * `same`, `films` and `prints` write down names, which change. Here is what is changed in them
 * so that an old and a new word count as the same: see `canon.mjs`.
 */
const AFTER = (line) => [
  line,
  `${line}\nimport { canon } from "../rename/canon.mjs"`,
]

export const HOOKS = {
  "knip.json": [['"entry": [', '"entry": [\n    "scripts/rename/rename.mjs",']],
  "scripts/same/play.mjs": [
    AFTER('import { parentPort, workerData } from "node:worker_threads"'),
    [
      "JSON.stringify([input, run.events])",
      "canon(JSON.stringify([input, run.events]))",
    ],
    ["hash.update(writeDown(run))", "hash.update(canon(writeDown(run)))"],
  ],
  "scripts/film/same.mjs": [
    AFTER(
      'import { isMainThread, parentPort, Worker } from "node:worker_threads"',
    ),
    ["hash.update(screen.name)", "hash.update(canon(screen.name))"],
    [
      "JSON.stringify(screen.run.events)",
      "canon(JSON.stringify(screen.run.events))",
    ],
    ["writeDown(screen.run)", "canon(writeDown(screen.run))"],
    ["prints[told.name]", "prints[canon(told.name)]"],
  ],
  "scripts/sheets/prints.mjs": [
    AFTER('import { Script } from "node:vm"'),
    [
      '(JSON.stringify(value) ?? "nothing")',
      'canon(JSON.stringify(value) ?? "nothing")',
    ],
    [
      ".toSorted()\n  return `{${parts.map((key) => `${key}:${tell(",
      ".map((key) => [canon(key), key])\n    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))\n  return `{${parts.map(([name, key]) => `${name}:${tell(",
    ],
    [
      "prints[`${file} ${name}`] = print.slice(0, 16)",
      "const at = canon(`${file} ${name}`)\n    prints[at] = [...(prints[at] ?? []), print.slice(0, 16)].toSorted()",
    ],
    [
      "prints[name] !== before[name]",
      "`${prints[name]}` !== `${before[name]}`",
    ],
  ],
}
