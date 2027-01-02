import type { Container } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import { oomph } from "@/src/session/oomph"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import { isPlunging } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { CALM_STEPS } from "@/src/sim/tricks"
import { chance } from "./between"
import { AIR, DOWN, MOST_SHAKE, GOLD, bladeLightOf } from "./effects/look"
import { goOn } from "./effects/falls"
import { showEvent } from "./effects/index"
import { createPops } from "./effects/pops"
import type { Finale, Tools } from "./effects/show"
import type { Flashes } from "./flashes"
import type { Corner } from "./hud/clear"
import { heroLooks } from "./heroes"
import { createCrowns } from "./moments/crowns"
import { showSoul } from "./moments/soul"
import { createTurns } from "./moments/turns"
import { createMarks } from "./marks/view"
import { createNumbers } from "./sparks/numbers"
import { createSparks, type Sparks } from "./sparks/sparks"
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
  /** What knacks throw up is among it. */
  sparks: Sparks
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
  draw: (alpha: number) => void
  /** Leaves nothing of what was to be seen. */
  clear: () => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

const SHAKE_FADE = 0.86
const GLINT_EVERY = 50

export const createEffects = (
  comfort: Pick<Comfort, "shake" | "flashes" | "numbers" | "words">,
  flashes: Flashes,
  window: Tools["window"],
): Effects => {
  const sparks = createSparks(FONT, {
    small: () => comfort.flashes,
    large: flashes.ask,
  })
  const { burst, glint } = sparks
  const wrecks = createWrecks()
  // They fall behind the hero, who has to be seen.
  sparks.behind.addChild(wrecks.view)
  const marks = createMarks()
  // Splinters fly before them, and nothing lies under them but the foe.
  sparks.front.addChildAt(marks.view, 0)
  const numbers = createNumbers(FONT, () => comfort.words)
  let corner: Corner = { x: 0, y: 0, scale: 1 }
  const { say } = numbers
  const pops = createPops()
  const crowns = createCrowns()
  const showTurns = createTurns()
  sparks.front.addChild(crowns.view, pops.view, numbers.view)
  let shaking = 0
  let isStill = false
  let here: readonly Foe[] = []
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
    marks,
    numbers,
    say,
    shakeBy,
    after,
    before,
    corner: () => corner,
    comfort,
    pops,
    crowns,
    window,
    celebrate(boss) {
      finale = boss
    },
    clear() {
      pops.clear()
      crowns.clear()
      sparks.clear()
      wrecks.clear()
      marks.clear()
      numbers.clear()
      later = []
      finale = null
    },
  }

  /** With more weight in blows the picture is shoved by them, and doesn't shiver. */
  const steady: Tools = { ...tools, shakeBy: () => {} }
  const isShoved = ({ type }: GameEvent) =>
    oomph() > 0 && (type === "foeHit" || type === "foeFell")

  /** For as long as the next swing is a harder one, slivers of light rise around her. */
  const showCalm = ({ step, hero }: Run) => {
    if (hero.calmSteps <= CALM_STEPS || step % 5 > 0) return
    const aside = Math.sin(step * 2.4) * 62
    const from = { x: hero.x + aside, y: hero.y - 24 - (step % 5) * 12 }
    burst(from, {
      count: 1,
      colors: AIR,
      vy: -3,
      speed: 0.4,
      size: 30,
      gravity: 0,
      life: 34,
      inFront: 1,
    })
  }

  /** What a hero that is very fast leaves behind, all along its way. */
  const trail = (run: Run) => {
    const { hero, heir } = run
    const isFalling = isPlunging(hero)
    // Under water it leaves a wake instead.
    const isDashing = hero.move === "dash" && heir.hero !== "angler"
    if (!isDashing && !isFalling) return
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

  /** Through its burst seams a quilt loses a feather now and then. */
  const leak = ({ kind, cracks, x, y, height, vx }: Foe, step: number) => {
    if (kind !== "eiderdowager" || cracks === 0) return
    if (step % Math.round(14 / cracks) !== 0) return
    burst(
      { x: x + chance(-60, 60), y: y - height * chance(0.2, 0.6) },
      {
        count: 1,
        colors: DOWN,
        vx: vx * 0.3,
        speed: 2,
        size: 30,
        gravity: 0.05,
        life: 60,
      },
    )
  }

  return {
    clear: tools.clear,
    behind: sparks.behind,
    front: sparks.front,
    sparks,
    step(run, seen) {
      corner = seen
      marks.step()
      for (const event of run.events)
        showEvent(event, isShoved(event) ? steady : tools, run)
      showTurns(run, tools)
      const { foes, props, grid } = run.rooms[run.at]
      before.foes = foes
      before.props = props
      // They are read while all else stands still.
      numbers.step(corner)
      here = foes
      shaking *= SHAKE_FADE
      // While all stands still, the splinters hang in the air as well.
      isStill = run.freeze > 0
      if (isStill) return
      for (const foe of foes) leak(foe, run.step)
      sparks.step(grid)
      wrecks.step(grid)
      trail(run)
      showCalm(run)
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
      crowns.step(run, tools)
      showSoul(run, tools)
    },
    draw(alpha) {
      sparks.draw(isStill ? 0 : alpha)
      wrecks.draw(isStill ? 0 : alpha)
      numbers.draw(alpha)
      marks.draw(here, isStill ? 1 : alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7 * comfort.shake,
      y: chance(-shaking, shaking) * 0.7 * comfort.shake,
    }),
  }
}
