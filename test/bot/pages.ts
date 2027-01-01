import { NO_BUTTONS } from "@/src/session/buttons"
import type { Game, Screen } from "@/src/session/game"
import { pieceNames } from "@/src/sim/gear"
import { outfitFor } from "./measure"

/*
 * Turns the pages between two runs, over and over, of a family that owns a lot. It is put
 * into the page by scripts/speed.mjs, which measures the frames meanwhile.
 */

declare const game: Game
declare const probe: { label: () => string }

/** So much the family has spent: most of the feathers have grown. */
const SPENT = 60_000
/** So many steps belong to what was done last, and so many go by before the next. */
const OPENS_STEPS = 25
const STAYS_STEPS = 80

const { legacy, step } = game
Object.assign(legacy, {
  levels: outfitFor(SPENT, 1),
  gold: 1e6,
  bosses: 3,
  deepest: 4,
})
for (const name of pieceNames) legacy.gear.prints[name] = [1]

type Choice = Parameters<Game["choose"]>[0]
/** What is chosen and taken on each page, and the next time that it is shown. */
const ways: Partial<Record<Screen["name"], Choice[]>> = {
  upgrades: ["wardrobe", "gate", "go"],
  wardrobe: ["hen"],
  gate: ["go"],
}
const feathers = Object.keys(legacy.levels) as Choice[]

let name: Screen["name"] = game.screen.name
let what = ""
let since = 0
let turn = 0
let feather = 0
let looked = 0
let visits = 0
let isDown = false

const doNext = () => {
  const { screen } = game
  since = 0
  if (screen.name === "run") {
    screen.run.hero.health = 0
    screen.run.ending = "fallen"
    what = "a hero falls"
    return
  }
  // On the page of the hen, one looks at some feathers first, and buys one.
  if (screen.name === "upgrades" && looked < 4) {
    looked += 1
    isDown = looked === 4
    what = isDown ? "a feather is bought" : "another feather"
    if (!isDown) game.choose(feathers[(feather += 7) % feathers.length])
    return
  }
  const all = ways[screen.name]
  if (all) game.choose(all[turn % all.length])
  if (screen.name === "upgrades") turn += 1
  isDown = true
}

Object.assign(game, {
  step() {
    since += 1
    if (game.screen.name !== name) {
      ;({ name } = game.screen)
      since = 0
      looked = 0
      visits += 1
      what = `${name} opens`
    }
    if (since === STAYS_STEPS) doNext()
    step({ ...NO_BUTTONS, confirm: isDown && since < 5 })
    if (since >= 5) isDown = false
  },
})

probe.label = () =>
  visits === 0 ? "" : since < OPENS_STEPS ? what : `${name}, still`
