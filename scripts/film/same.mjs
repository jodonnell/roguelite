/*
 * Tells whether all films of `scripts/film/scenes.ts` still play the same, in one or two
 * minutes and without drawing them. For whoever moves or tidies what they are made of.
 *
 *   npm run films keep   before the change: keeps what happens in each
 *   npm run films        after it: lists what isn't as it was, and fails if anything is
 *
 * Each is played for up to 400 steps, and a whole fight for 100, with every event and all of the state, and so are
 * its length and all else that the camera is told. A film that breaks is told too, and
 * only is a failure if it didn't break before.
 */
import "../../test/setup/load.ts"
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { isMainThread, parentPort, Worker } from "node:worker_threads"
import { canon } from "../rename/canon.mjs"

const kept = fileURLToPath(
  new URL("../../node_modules/.cache/films.json", import.meta.url),
)
const LONGEST = 400
/** A whole fight is longer than this. The same bot plays all of it, so its beginning will do. */
const WHOLE_FIGHT = 1000
const BEGINNING = 100
/** All of the state is looked at this often, and what happens in each step. */
const EACH = 40

const tell = async () => {
  // The game is loaded first, as in the page: some of its files need each other in turn.
  await import("../../src/session/game.ts")
  const { NO_BUTTONS } = await import("../../src/session/buttons.ts")
  const { scenes } = await import("./scenes.ts")
  const { writeDown } = await import("../../src/sim/writeDown.ts")
  const play = (name) => {
    // The same chances each time.
    let chance = 1
    Math.random = () => {
      chance = (chance * 16807) % 2147483647
      return chance / 2147483647
    }
    const scene = scenes[name]()
    const { steps, skips = 0, game, before } = scene
    const { paints = 0, isFirst = false, hasThorns = false } = scene
    const hash = createHash("sha1")
    hash.update(JSON.stringify([steps, skips, paints, isFirst, hasThorns]))
    const look = (isWhole) => {
      const { screen } = game
      hash.update(canon(screen.name))
      if (screen.name !== "run") return
      hash.update(canon(JSON.stringify(screen.run.events)))
      if (isWhole) hash.update(canon(writeDown(screen.run)))
    }
    const go = (at) => {
      scene.step(NO_BUTTONS, at)
      look(at % EACH === 0)
    }
    // As the camera does it: one step to paint the first picture, and then the rest.
    if (game.screen.name === "run" && !isFirst) game.screen.run.step = 60
    look(true)
    for (let i = 0; i < skips + 1; i += 1) go(i)
    before?.()
    const most = steps > WHOLE_FIGHT ? BEGINNING : LONGEST
    for (let i = 0; i < Math.min(steps, most); i += 1) go(i)
    look(true)
    return hash.digest("hex").slice(0, 16)
  }
  parentPort.on("message", (name) => {
    if (name === null) return parentPort.close()
    let print
    try {
      print = play(name)
    } catch (error) {
      print = `breaks: ${error.message}`
    }
    parentPort.postMessage({ name, print })
  })
  parentPort.postMessage({ names: Object.keys(scenes) })
}

const ask = async () => {
  const began = Date.now()
  const prints = {}
  let names = null
  const work = () =>
    new Promise((done, fail) => {
      const worker = new Worker(new URL(import.meta.url))
      worker.on("error", fail).on("exit", done)
      worker.on("message", (told) => {
        if (told.names) names ??= [...told.names]
        else prints[canon(told.name)] = told.print
        worker.postMessage(names.shift() ?? null)
      })
    })
  await Promise.all(Array.from({ length: availableParallelism() }, work))

  const all = Object.keys(prints).toSorted()
  const broken = all.filter((name) => prints[name].startsWith("breaks"))
  for (const name of broken) console.log(`${name} ${prints[name]}`)
  const count = `${all.length} films, ${Math.round((Date.now() - began) / 1000)} s`
  if (process.argv.includes("keep")) {
    mkdirSync(fileURLToPath(new URL(".", `file://${kept}`)), {
      recursive: true,
    })
    writeFileSync(kept, JSON.stringify(prints))
    console.log(`Kept ${count}.`)
    return
  }
  const before = JSON.parse(readFileSync(kept, "utf8"))
  const list = (title, some) =>
    some.length > 0 && console.log(`${title}:\n  ${some.join("\n  ")}`)
  const gone = Object.keys(before).filter((name) => !(name in prints))
  const changed = all.filter(
    (name) => name in before && before[name] !== prints[name],
  )
  list("Gone", gone)
  list(
    "New",
    all.filter((name) => !(name in before)),
  )
  list("CHANGED", changed)
  console.log(`${changed.length} changed, ${gone.length} gone, of ${count}.`)
  process.exitCode = changed.length + gone.length > 0 ? 1 : 0
}

await (isMainThread ? ask() : tell())
