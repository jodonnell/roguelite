/*
 * Lists every text of the game that explains something, in the order of its kind.
 *
 *   npm run words             all of them, in a second or two
 *   npm run words upgrades    only the kinds that have one of these in their name
 *
 * After `--`, `--long` lists only those of which a line has more than 12 words.
 */
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))
const words = process.argv.slice(2)
const only = words.filter((word) => !word.startsWith("--"))
const isLong = words.includes("--long")
const MOST_WORDS = 12

/** What is told with a picture of the hero, and only as text within the code. */
const PAGES = [
  "src/draw/wild/hints.ts",
  "src/draw/promises/words.ts",
  "src/draw/lessons.ts",
  "src/draw/keyWords.ts",
  "src/draw/gifts.ts",
  "src/draw/siege.ts",
  "src/draw/seller.ts",
  "src/draw/homeward.ts",
  "src/draw/hud/coach.ts",
  "src/draw/hud/found.ts",
  "src/draw/hud/purse.ts",
  "src/draw/hud/wholeMap.ts",
  "src/draw/effects/candles.ts",
  "src/draw/effects/lowSecrets.ts",
  "src/draw/hunter/telling.ts",
  "src/sim/gear/compare.ts",
  "src/sim/finds/pairs.ts",
  "src/sim/finds/themes.ts",
  ..."account bindings broughtPrints caps cards chronicle daily ending feat finds gate heaps heirs henDoors homecoming howTo needs oddness options outlook packed pause summary title upgrades wardrobe whatDidIt worn"
    .split(" ")
    .map((page) => `src/draw/pages/${page}.ts`),
]
/** A comment, or a text in quotes of any kind. What comes first counts. */
const PIECES = /\/\*[\s\S]*?\*\/|\/\/.*|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g

const textsIn = (code) =>
  (code.replace(/^import[\s\S]*?from ".*"$/gm, "").match(PIECES) ?? [])
    .filter((piece) => !piece.startsWith("/"))
    .map((piece) => piece.slice(1, -1))
    .filter((text) => /[a-z]{2}/.test(text) && /\s|^[A-Z]/.test(text))

const say = (kind, name, texts) => {
  const all = texts.filter(Boolean)
  const isShown = !isLong || all.some((t) => t.split(" ").length > MOST_WORDS)
  if (all.length > 0 && isShown)
    console.log(`${kind}\t${name}\t${all.join(" | ")}`)
}
const isAsked = (kind) =>
  only.length === 0 || only.some((word) => kind.includes(word))

const server = await createServer({
  root,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { kinds } = await server.ssrLoadModule("/scripts/words/kinds.ts")
for (const [kind, all] of Object.entries(kinds).filter(([kind]) =>
  isAsked(kind),
))
  for (const [name, texts] of all) say(kind, name, texts)
await server.close()

for (const path of PAGES.filter(isAsked))
  for (const text of textsIn(await readFile(root + path, "utf8")))
    say("page", path.replace("src/draw/", ""), [text])
