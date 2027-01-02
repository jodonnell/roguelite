import { Container } from "pixi.js"
import type { Legacy } from "@/src/sim/legacy"
import { foes } from "@/src/sim/foes"
import { isHere, isHuntedHere, whyItGoes } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { smooth } from "../between"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"
import { SPARES, tauntOf } from "./telling"

const Y = 208
const COMES = 14
const GOES = 20
/** Its name is said once in a run, and again if it is called. Some hear more than that. */
const STAYS = { name: 70, line: 150 }
/** From so near it is in the picture, and one sees whose name that is. */
const IN_SIGHT = { x: 900, y: 520 }
const LINE = "It wants your gold. Run until its eyes close!"

/** Whether it is there, and lets the hero go by for want of gold. */
const isSpared = (run: Run) =>
  isHere(run) && !isHuntedHere(run) && whyItGoes(run) === "poor"

/** Says who it is as it comes in for the first time, over all that goes on. */
export const createArrival = () => {
  const name = words(foes.vespergilt.name, 0, 0, {
    size: 92,
    color: "#ffd98a",
    hasEdge: true,
  })
  const line = words(LINE, 0, 84, { size: 46, color: "#ffffff", hasEdge: true })
  const view = new Container({
    children: [name, line],
    x: STAGE_WIDTH / 2,
    y: Y,
    visible: false,
  })
  let steps = Infinity
  let shown: Run | null = null
  let hasSaid = false
  /** It lets a hero go by, and says so the first time in a run. */
  let isSparing = false
  let hasSpared = false
  let sparedIn = -1
  let wasCalled = false
  const isInSight = ({ hero, hunter }: Run) =>
    !!hunter &&
    Math.abs(hunter.foe.x - hero.x) < IN_SIGHT.x &&
    Math.abs(hunter.foe.y - hero.y) < IN_SIGHT.y
  return {
    view,
    step(run: Run) {
      if (shown !== run) {
        // The parts of a castle are runs of their own.
        if ((run.hunter?.hunts ?? 0) === 0) hasSaid = false
        if (shown?.heir !== run.heir) hasSpared = false
        steps = Infinity
      }
      shown = run
      const isCalled = !!run.hunter?.isCalled
      if (isCalled && !wasCalled) hasSaid = false
      wasCalled = isCalled
      // Once it is beaten, nobody has to run any more.
      steps = run.hunter?.isBeaten ? Infinity : steps + 1
      // Nor from one that has had enough: its name goes at once.
      if (run.hunter?.mood === "prowls" && !isSparing)
        steps = Math.max(steps, STAYS.line + COMES)
      // What it said there isn't to lie over the next fight.
      if (isSparing && run.at !== sparedIn)
        steps = Math.max(steps, STAYS.line + COMES)
      if (!hasSpared && !hasSaid && isSpared(run)) {
        hasSpared = isSparing = true
        sparedIn = run.at
        steps = 0
      }
      if (!hasSaid && isHuntedHere(run) && isInSight(run)) {
        hasSaid = true
        isSparing = false
        steps = 0
      }
    },
    draw(run: Run, { hasMetHunter }: Legacy) {
      const taunt = isSparing ? SPARES : tauntOf(run)
      const isItsOwn = isSparing || (hasMetHunter && taunt !== "")
      line.text = isItsOwn ? `“${taunt}”` : LINE
      line.visible = !hasMetHunter || taunt !== ""
      const all = COMES + STAYS[line.visible ? "line" : "name"] + GOES
      const says = line.visible ? `${name.text}. ${line.text}` : name.text
      view.visible =
        steps < all && !run.ending && turns.ask("hunter", "danger", says)
      if (!view.visible) return
      const come = smooth(Math.min(1, steps / COMES))
      view.alpha = Math.min(1, (all - steps) / GOES) * come
      name.scale.x = 1 + 0.2 * (1 - come)
    },
  }
}
