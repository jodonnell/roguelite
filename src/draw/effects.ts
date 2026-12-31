import type { Container } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import { isPlunging } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { MOST_SHAKE, GOLD, chance, bladeLightOf } from "./effects/look"
import { goOn } from "./effects/falls"
import { showEvent } from "./effects/index"
import { createPops } from "./effects/pops"
import type { Finale, Tools } from "./effects/show"
import { heroLooks } from "./heroes"
import { createNumbers } from "./sparks/numbers"
import { createSparks } from "./sparks/sparks"
import { createWrecks } from "./sparks/wrecks"
import { FONT } from "./stage"

/*
 * What is only there to be felt: splinters, light, numbers and the shaking of the
 * screen. It goes by the game's steps, but nothing in the game depends on it.
 *
 * What happens all the time is small. Only what is rare may be large, and then it
 * is behind the hero and the foes, so that nobody loses sight of them.
 */

type Effects = Readonly<{
  /** What goes behind the foes and the hero, and what goes before them. */
  behind: Container
  front: Container
  step: (run: Run) => void
  draw: (alpha: number) => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

const SHAKE_FADE = 0.86

const GLINT_EVERY = 50

export const createEffects = (
  comfort: Pick<Comfort, "shake" | "flashes">,
): Effects => {
  const sparks = createSparks(FONT, () => comfort.flashes)
  const { glint } = sparks
  const wrecks = createWrecks()
  // They fall behind the hero, who has to be seen.
  sparks.behind.addChild(wrecks.view)
  const numbers = createNumbers(FONT)
  const { say } = numbers
  const pops = createPops()
  sparks.front.addChild(pops.view, numbers.view)
  let shaking = 0
  let isStill = false
  let finale: Finale | null = null
  /** What is to be seen only after some steps. */
  let later: { steps: number; show: () => void }[] = []

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  const after = (steps: number, show: () => void) => later.push({ steps, show })
  const before: Tools["before"] = { foes: [], props: [] }

  const tools: Tools = {
    ...sparks,
    wrecks,
    numbers,
    say,
    shakeBy,
    after,
    before,
    pops,
    celebrate(boss) {
      finale = boss
    },
    clear() {
      pops.clear()
      sparks.clear()
      wrecks.clear()
      numbers.clear()
      later = []
      finale = null
    },
  }

  /** What a hero that is very fast leaves behind, all along its way. */
  const trail = (run: Run) => {
    const { hero, heir } = run
    const isFalling = isPlunging(hero)
    if (hero.move !== "dash" && !isFalling) return
    const colors = [...bladeLightOf(run), heroLooks[heir.hero].ownColors[0]]
    const { x, y, height, width } = hero
    for (let i = 0; i < 2; i += 1) {
      // Each in a part of its own, so that they never lie in a heap.
      const part = (i + Math.random()) / 2
      const at = isFalling
        ? { x: x + (part - 0.5) * width * 1.3, y: y - height - 20 }
        : { x: x - hero.facing * 30, y: y - 12 - part * (height - 16) }
      const color = colors[Math.floor(Math.random() * colors.length)]
      sparks.streak(at, isFalling ? Math.PI / 2 : 0, chance(46, 104), color)
    }
  }

  /** Coins ring when they touch the floor, and catch the light where they lie. */
  const glitter = (run: Run) => {
    for (const { look, age, x, y, vy, isGrounded, isTaken } of run.rooms[run.at]
      .loot) {
      if (look !== "coin" || isTaken) continue
      const hasBounced = isGrounded && vy < -3
      const isLit = isGrounded && (age + Math.floor(x)) % GLINT_EVERY === 0
      if (hasBounced || isLit) glint({ x: x + 5, y: y - 20 }, 0.6, GOLD[1])
    }
  }

  return {
    behind: sparks.behind,
    front: sparks.front,
    step(run) {
      for (const event of run.events) showEvent(event, tools, run)
      const { foes, props, grid } = run.rooms[run.at]
      before.foes = foes
      before.props = props
      // They are read while all else stands still.
      numbers.step()
      shaking *= SHAKE_FADE
      // While all stands still, the splinters hang in the air as well.
      isStill = run.freeze > 0
      if (isStill) return
      sparks.step(grid)
      wrecks.step(grid)
      trail(run)
      glitter(run)
      const due = later.filter(({ steps }) => steps <= 0)
      later = later.filter(({ steps }) => steps > 0)
      for (const one of later) one.steps -= 1
      for (const one of due) one.show()
      if (finale) {
        goOn(finale, tools)
        finale =
          finale.steps > 0 ? { ...finale, steps: finale.steps - 1 } : null
      }
      pops.step()
    },
    draw(alpha) {
      sparks.draw(isStill ? 0 : alpha)
      wrecks.draw(isStill ? 0 : alpha)
      numbers.draw(alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7 * comfort.shake,
      y: chance(-shaking, shaking) * 0.7 * comfort.shake,
    }),
  }
}
