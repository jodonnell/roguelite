/*
 * Tells whether all glass, poses, colors and notes are still the same numbers, in half
 * a minute and without a browser. For whoever tidies up, and wants nothing to be seen of it.
 *
 *   npm run prints keep   before the change: keeps a print of all that there is
 *   npm run prints        after it: lists what isn't as it was, and fails if anything is
 *
 * It looks at whatever stands at the top of a file in src/draw/ and src/sound/, exported
 * or not. Functions are called with a few numbers, and what they answer is part of the
 * print, and so is all that they cut. What needs a browser or a run is left out: look at `npm run sheets` for that.
 */
import "../../test/setup/load.ts"
import { createHash } from "node:crypto"
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import { Script } from "node:vm"
import { canon } from "../rename/canon.mjs"

const root = fileURLToPath(new URL("../..", import.meta.url))
const kept = `${root}node_modules/.cache/prints.json`
/** In place of what cuts glass: it writes down all that is cut. */
const CUTTER = Symbol("cutter")
/** What each function is asked, one after the other. */
const ASKED = [
  [CUTTER, 14, 9, 5, 3],
  [0, 0, 0, 0],
  [0.3, 0.7, 0.2, 0.9],
  [1, 1, 1, 1],
  [14, 9, 5, 3],
  [-37, 22, 60, -8],
]
/** A function may answer with another. */
const DEEPEST = 2
/** Some never end when they are asked something odd. Those are only named. */
const LONGEST_MS = 1000
const ask = new Script("globalThis.askPrint()")
const endless = new Set()

/** Every file tells what it has at its top, whether it exports it or not. */
const files = new Map()
globalThis.tellPrints = (file, told) => files.set(file, told)
registerHooks({
  resolve: (path, context, next) =>
    next(path === "." ? "./index" : path, context),
  load(url, context, next) {
    const loaded = next(url, context)
    const [, file] = url.match(/\/(src\/(?:draw|sound)\/.*\.ts)$/) ?? []
    if (!file) return loaded
    const code = String(loaded.source)
    const names = [...code.matchAll(/^(?:export )?const (\w+)/gm)]
    const told = names.map(([, name]) => name).join(", ")
    const source = `${code}\nglobalThis.tellPrints(${JSON.stringify(file)}, { ${told} })\n`
    return { ...loaded, source }
  },
})

/** The same chances each time. */
let chance = 0
Math.random = () => {
  chance = (chance * 16807 + 11) % 2147483647
  return chance / 2147483647
}

/** All that is in a value, as text. What belongs to a browser or to Pixi is only named. */
const tell = (value, depth = 0, above = []) => {
  if (typeof value === "function") {
    if (depth > DEEPEST || /^class\b/.test(String(value))) return "function"
    return ASKED.map((asked) => {
      chance = 1
      if (endless.has(value)) return "endless"
      const cut = []
      const cutter = (...all) => {
        cut.push(tell(all, depth + 1, above))
        return cutter
      }
      const given = asked.map((one) => (one === CUTTER ? cutter : one))
      const answer = () => {
        const told = value(...given)
        const isCutter = told === cutter
        return [
          isCutter ? "cutter" : tell(told, depth + 1, above),
          ...cut,
        ].join()
      }
      try {
        if (depth > 0) return answer()
        globalThis.askPrint = answer
        return ask.runInThisContext({ timeout: LONGEST_MS })
      } catch (error) {
        if (error?.code !== "ERR_SCRIPT_EXECUTION_TIMEOUT") return "fails"
        endless.add(value)
        return "endless"
      }
    }).join("|")
  }
  if (typeof value === "bigint" || typeof value === "symbol")
    return String(value)
  if (typeof value !== "object" || value === null) {
    return Object.is(value, -0)
      ? "0"
      : canon(JSON.stringify(value) ?? "nothing")
  }
  if (above.includes(value)) return "itself"
  const all = [...above, value]
  if (Array.isArray(value) || ArrayBuffer.isView(value)) {
    return `[${Array.from(value, (one) => tell(one, depth, all)).join()}]`
  }
  const kind = Object.getPrototypeOf(value)
  if (kind !== Object.prototype && kind !== null) {
    return kind.constructor?.name ?? "thing"
  }
  const parts = Object.keys(value)
    .filter((key) => value[key] !== undefined)
    .map((key) => [canon(key), key])
    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return `{${parts.map(([name, key]) => `${name}:${tell(value[key], depth, all)}`).join()}}`
}

process.on("unhandledRejection", () => {})
const unread = {}
for (const file of globSync("src/{draw,sound}/**/*.ts", {
  cwd: root,
}).toSorted()) {
  try {
    await import(pathToFileURL(root + file).href)
  } catch (error) {
    unread[file] = error.message.split("\n")[0]
  }
}
const prints = {}
for (const file of [...files.keys()].toSorted()) {
  for (const [name, value] of Object.entries(files.get(file))) {
    const print = createHash("sha256").update(tell(value)).digest("hex")
    const at = canon(`${file} ${name}`)
    prints[at] = [...(prints[at] ?? []), print.slice(0, 16)].toSorted()
  }
}
const count = `${Object.keys(prints).length} prints of ${files.size} files`

if (process.argv.includes("keep")) {
  mkdirSync(`${root}node_modules/.cache`, { recursive: true })
  writeFileSync(kept, JSON.stringify({ prints, unread }))
  console.log(`Kept ${count}.`)
  process.exit()
}
const { prints: before, unread: unreadBefore } = JSON.parse(
  readFileSync(kept, "utf8"),
)
const changed = Object.keys(before).filter(
  (name) => name in prints && `${prints[name]}` !== `${before[name]}`,
)
const list = (title, names) =>
  names.length > 0 && console.log(`${title}:\n  ${names.join("\n  ")}`)
// Workers need a browser, and were never read. Any other is broken now.
const broken = Object.keys(unread).filter((file) => !(file in unreadBefore))
list(
  "CAN'T BE READ",
  broken.map((file) => `${file}: ${unread[file]}`),
)
list(
  "Gone",
  Object.keys(before).filter((name) => !(name in prints)),
)
list(
  "New",
  Object.keys(prints).filter((name) => !(name in before)),
)
list("CHANGED", changed)
console.log(`${changed.length} changed, of ${count}.`)
process.exit(changed.length + broken.length > 0 ? 1 : 0)
