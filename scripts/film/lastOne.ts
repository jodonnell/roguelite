import { enterRoom } from "@/src/sim/doors"
import { type FoeName, foes as foeKinds } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor, startWith } from "../../test/bot/measure"
import { gameOf, inRoom, type Scene } from "./stage"

/*
 * Fights in which one would have to search for somebody, and the pane at the edge of the
 * picture that says where the nearest is: `npm run film last-one`. In "last-one-faces" it
 * shows each monster for `EACH` steps.
 */

const names = Object.keys(heroes) as HeroName[]
const SPENT = [1500, 3000, 7000, 14_000, 20_000]
const EACH = 6
const BEGINS = 130

/** As `npm run sight` plays it, so that what it finds can be looked at. */
const fight =
  (part: number, seed: number, template: string, from = 0, steps = 900) =>
  (): Scene => {
    const random = 1000 + seed * 7919
    const run = startWith({
      random,
      heir: {
        name: "Bot",
        hero: names[seed % names.length],
        quirk: "storyteller",
      },
      levels: outfitFor(SPENT[part], random),
      level: "player",
      part,
      gone: 12,
    })
    run.hunter = null
    const room = run.castle.rooms.findIndex((one) => one.template === template)
    enterRoom(run, room, run.castle.rooms[room].exits[0].door)
    const bot = createBot(run, LEVELS.player, { random: seedRandom(seed + 7) })
    const play = () => {
      run.hero.health = run.stats.health
      stepRun(run, bot.input())
    }
    for (let i = 0; i < from; i += 1) play()
    let { step } = run
    return {
      game: gameOf(run),
      step() {
        run.step = step
        play()
        step = run.step
      },
      steps,
    }
  }

const KINDS = (Object.keys(foeKinds) as FoeName[]).filter(
  (kind) => !foeKinds[kind].isBoss,
)

const faces = (): Scene =>
  inRoom({
    steps: BEGINS + KINDS.length * EACH,
    after(at, run) {
      const kind = KINDS[Math.max(0, Math.floor((at - BEGINS) / EACH))]
      const room = run.rooms[run.at]
      if (!kind) return
      const foe = createFoe(kind, 1, 4 * CELL, 6 * CELL)
      room.foes = [foe]
    },
  })

/** A Crumbailiff that comes to the hero with its mat. */
const mat = (): Scene =>
  inRoom({
    steps: 420,
    after(at, run) {
      if (at > 0) return
      const { hero } = run
      run.hero.safeSteps = 1e6
      const foe = createFoe("crumbailiff", 1, hero.x + 15 * CELL, hero.y)
      run.rooms[run.at].foes = [foe]
    },
  })

export const lastOnes: Readonly<Record<string, () => Scene>> = {
  "last-one-faces": faces,
  "last-one-mat": mat,
  "last-one-spine": fight(1, 3, "greatSpine", 0, 2800),
  "last-one-gallery": fight(1, 0, "lowGallery", 0, 2400),
  "last-one-towers": fight(3, 1, "twinTowers", 0, 1600),
}
