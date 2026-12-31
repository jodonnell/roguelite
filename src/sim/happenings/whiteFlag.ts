import { colorRoom } from "@/src/sim/color"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { isInFullSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { giveGift } from "./gifts/give"
import type { Floor, Happening } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  go,
  isStruck,
  leave,
  recite,
  speak,
  tell,
  walk,
} from "./scene"

/** Those with a mother. */
const TIMID: readonly FoeName[] = [
  "candleback",
  "biter",
  "sloshpot",
  "puddlewick",
  "crumbailiff",
  "pewter",
  "lonesole",
]
/** It has seen so many others fall. */
const FALLEN = 2
const LEAST_AWAY = 120
const MOST_AWAY = 650
/** How long it stands there, and how fast it is gone. */
const STANDS = 460
const FLIGHT = 6
const SAVINGS = 25

/** The last foe of a room, if it would rather live. */
const lastOf = (run: Run): Foe | null => {
  const { rooms, at, hero } = run
  const { foes, siege, fallen } = rooms[at]
  const [foe, ...others] = foes
  if (!foe || others.length > 0 || fallen.length < FALLEN) return null
  if (siege?.waves.length || siege?.coming.length) return null
  if (!TIMID.includes(foe.kind) || foe.reign || foe.bond || foe.isCopy)
    return null
  if (foe.isSore || foe.rises || !foe.isGrounded || foe.tilt !== 0) return null
  const isBusy = foe.mood === "windup" || foe.mood === "strike"
  if (isBusy || foe.safeSteps > 0 || foe.stunSteps > 0) return null
  const away = Math.abs(foe.x - hero.x)
  if (away < LEAST_AWAY || away > MOST_AWAY) return null
  return isInFullSight(foe, run) ? foe : null
}

/** As far as it can run along its floor. */
const floorAt = (run: Run, { x, y, height }: Foe): Floor => {
  const { grid } = run.rooms[run.at]
  const isFree = (at: number) =>
    !isStoneAt(grid, at, y - height / 2) && isStoneAt(grid, at, y + 5)
  let [left, right] = [x, x]
  while (x - left < 900 && isFree(left - 30)) left -= 30
  while (right - x < 900 && isFree(right + 30)) right += 30
  return { x, y, left, right }
}

export const whiteFlag: Happening = {
  title: "The White Flag",
  needs: 1,
  finds(run) {
    const foe = lastOf(run)
    return foe && floorAt(run, foe)
  },
  open(run, scene) {
    const room = run.rooms[run.at]
    const foe = lastOf(run)
    if (!foe) return
    room.foes = []
    room.fallen.push({ x: foe.x, y: foe.y - foe.height / 2 })
    colorRoom(room)
    run.shots = []
    bring(scene, "foe", foe.x, {
      foe: foe.kind,
      facing: foe.facing,
      does: "yields",
    })
    // What it has on it is the hero's, whatever comes of it.
    const gold = kindOf(foe.kind).gold
    const { x, y } = foe
    const paid = spillGold(run, gold, x, y - foe.height)
    tell(run, scene, "surrenders", foe, { gold: paid })
    if (foe.purse > 0) run.gold += foe.purse
    go(scene, "yields")
  },
  step(run, scene) {
    const { part, steps } = scene
    const foe = actor(scene, "foe")
    if (part === "yields") {
      faceHero(foe, run)
      const { width, height } = kindOf(foe.foe ?? "candleback")
      if (steps > 30 && isStruck(run, foe, width, height)) {
        act(foe, "falls")
        const gold = spillGold(run, SAVINGS, foe.x, foe.y - 40)
        tell(
          run,
          scene,
          "felled",
          { x: foe.x, y: foe.y - height / 2 },
          { gold },
        )
        close(run, scene, "struck")
        leave(foe)
        return
      }
      recite(run, scene, [
        ["foe", "Stop! I give up! Take the purse! I have a mother!"],
        ["foe", "Two mothers, in fact. It was that sort of candle."],
      ])
      if (steps > STANDS) {
        act(foe, "runs")
        speak(
          run,
          scene,
          "foe",
          "You're not ...? I won't forget this. I forget everything!",
        )
        go(scene, "runs")
      }
    } else if (part === "runs") {
      const { hero } = run
      const isOff =
        steps > 50 &&
        walk(foe, hero.x < foe.x ? scene.right : scene.left, FLIGHT)
      if (!isOff && steps < 220) return
      giveGift(run, "owes", {}, foe.foe)
      leave(foe)
      close(run, scene, "spared")
    }
  },
}
