import type { Foe } from "@/src/sim/foes/foe"
import { setMood } from "@/src/sim/foes/foe"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { isLit, tellOf } from "./candles"

/** What a lord has of its health when it gets up once more. */
const HEALTH_PART = 0.34
/** Until then it lies there, and nothing hurts anybody. */
export const RISING_STEPS = 100
/** Then candles fall, one after so many steps, and each hangs there first. */
const CANDLES_EVERY = 84
const HANGS = 54
const FALLS_BY = 0.7
const CANDLE_SIZE = 44
const CANDLE_DAMAGE = 11
/** So far beside the hero one falls at most. */
const ASIDE = 5

export const lastWord: Candle = {
  name: "The Last Word",
  rule: "The lord of the castle has to have it. When it has fallen, it gets up once more.",
  riches: 0.05,
  flame: "#ffffff",
  step(run) {
    const { candles, rooms, at, hero, ending } = run
    if (candles.lastWord === null || ending) return
    candles.lastWord += 1
    const lord = rooms[at].foes.find(({ kind }) => kindOf(kind).isBoss)
    if (!lord) return
    if (candles.lastWord === RISING_STEPS) {
      lord.isSore = true
      setMood(lord, "idle")
      const { x, y, height } = lord
      tellOf(run, "lastWord", "rises", { x, y: y - height / 2 }, 300)
    }
    const since = candles.lastWord - RISING_STEPS
    if (since <= 0 || since % CANDLES_EVERY > 0) return
    const { grid } = rooms[at]
    // Every other one falls right where the hero stands.
    const isStray = (since / CANDLES_EVERY) % 2 === 0
    const aside = isStray ? draw(run, 2 * ASIDE + 1) - ASIDE : 0
    const wide = grid[0].length * CELL
    const x = Math.max(
      1.5 * CELL,
      Math.min(wide - 1.5 * CELL, hero.x + aside * CELL),
    )
    launch(run, {
      look: "candle",
      damage: CANDLE_DAMAGE,
      size: CANDLE_SIZE,
      x,
      y: ceilingAbove(grid, x, hero.y - hero.height) + 1.6 * CELL,
      vx: 0,
      vy: 0,
      gravity: FALLS_BY,
      waits: HANGS,
      thrower: { type: "candle", kind: "lastWord" },
    })
  },
}

/** Lets the last lord get up again that has just lost all its health, if it may. */
export const hasLastWord = (run: Run, lord: Foe): boolean => {
  const { candles, rooms, at } = run
  // Who only lodges here has nothing more to say.
  if (at === run.castle.lodger) return false
  if (!isLit(run, "lastWord") || candles.lastWord !== null) return false
  const { isBoss, health } = kindOf(lord.kind)
  const lords = rooms[at].foes.filter(({ kind }) => kindOf(kind).isBoss)
  if (!isBoss || lords.length > 1) return false
  candles.lastWord = 0
  lord.health = Math.ceil(health * HEALTH_PART)
  lord.safeSteps = RISING_STEPS
  lord.dazedSteps = RISING_STEPS
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  tellOf(run, "lastWord", "falls", {
    x: lord.x,
    y: lord.y - lord.height / 2,
  })
  return true
}
