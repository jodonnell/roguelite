import { boxOf, overlaps } from "@/src/sim/body"
import { nip } from "@/src/sim/finds/harm"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { powerOf } from "@/src/sim/strike"
import type { Candle } from "./candle"
import { type Echo, tellOf } from "./candles"

/** A blow comes back after so many steps. */
export const COMES_BACK = 80
/** For so many steps before that, it is to be seen that it hurts. */
export const WARNS_FOR = 32
/** Between two blows that come back. */
const REST_STEPS = 34
const MOST = 4
const DAMAGE = 11
/** What is left for a foe of what the blow was. */
const PART = 0.6
/** It hits so far about where the hero stood. */
const BEHIND = 24
const MOST_REACH = 210

/** Keeps in mind where the hero has just struck. */
const listen = (run: Run) => {
  const { hero, stats, candles } = run
  const isFirstCut = hero.move === "swing" && hero.moveSteps === stats.windup
  if (!isFirstCut || candles.echoRest > 0 || candles.echoes.length >= MOST)
    return
  candles.echoRest = REST_STEPS
  const { x, y, facing, height } = hero
  const front = x + facing * Math.min(MOST_REACH, stats.reach)
  const back = x - facing * BEHIND
  candles.echoes.push({
    x,
    y,
    facing,
    damage: powerOf(run) * PART,
    age: 0,
    box: {
      left: Math.min(front, back),
      right: Math.max(front, back),
      top: y - height,
      bottom: y,
    },
  })
}

const strikeAgain = (run: Run, { box, damage, facing, x, y }: Echo) => {
  const middle = {
    x: (box.left + box.right) / 2,
    y: (box.top + box.bottom) / 2,
  }
  tellOf(run, "backtalker", facing > 0 ? "right" : "left", middle, 90)
  for (const foe of run.rooms[run.at].foes) {
    if (boxesOf(foe).some((one) => overlaps(box, one)))
      nip(run, foe, damage, x - facing)
  }
  if (overlaps(box, boxOf(run.hero)))
    hurtHero(run, DAMAGE, x - facing, { candle: "backtalker" })
  tellOf(run, "backtalker", "struck", { x, y })
}

export const backtalker: Candle = {
  name: "The Backtalker",
  rule: "Every blow comes back a moment later, and hits whoever stands there. You too.",
  riches: 0.05,
  flame: "#c9a2ff",
  step(run) {
    const { candles } = run
    if (candles.at !== run.at || run.ending) {
      candles.echoes = []
      return
    }
    candles.echoRest = Math.max(0, candles.echoRest - 1)
    listen(run)
    for (const echo of candles.echoes) {
      echo.age += 1
      if (echo.age >= COMES_BACK) strikeAgain(run, echo)
    }
    candles.echoes = candles.echoes.filter(({ age }) => age < COMES_BACK)
  },
}
