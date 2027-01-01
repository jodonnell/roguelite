import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { IdeaOf } from "@/src/sim/ideas"
import { type LordName, lordNames } from "@/src/sim/lords"
import type { Run } from "@/src/sim/state"
import { lordLookOf } from "../lords"
import type { PlateOf } from "../lords/look"
import { INK } from "../look"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"

/*
 * The one line with which a lord tells that this time will be another. Most say it on a
 * plate over their heads, and it is gone before their first blow: what stands on it is
 * `plate` in the file of the lord in `lords/`. The Eiderdowager says hers to the whole
 * hall. The Tollcrab shouts (`effects/antics/`), and the Stenotaph writes (`inkIdeas.ts`).
 */

const COMES = 8
const GOES = 14
const TAIL = 24
const PAD = { x: 30, y: 18 }
/** What stands in the middle of a hall stays free. */
const MIDDLE = 70

type Said = Readonly<{ by: LordName; plate: PlateOf; says: string }>

/** Who says what this time, if it is said on a plate. */
const saidIn = ({ idea }: Run): Said | null => {
  if (!idea) return null
  for (const by of lordNames) {
    const plate = lordLookOf(by)?.plate
    const says = plate?.says[idea]
    if (plate && says) return { by, plate, says }
  }
  return null
}

/** So many words on a plate, with a tail to who says them. */
export const createPlate = (
  { says, size, isAside }: Pick<PlateOf, "size" | "isAside"> & { says: string },
  from: number,
) => {
  const text = words(says, 0, 0, { size, color: "#fff2d0" })
  const [half, high] = [text.width / 2 + PAD.x, text.height + 2 * PAD.y]
  text.y = -high / 2
  // It gives way to the side, and its tail still points at who speaks.
  const off = from - SCREEN_WIDTH / 2
  const gives = Math.max(0, Math.min(half - 40, half + MIDDLE - Math.abs(off)))
  const at = isAside ? Math.sign(off) * gives : 0
  const pane = new Graphics()
    .poly([
      -half,
      -high + 8,
      -half + 12,
      -high,
      half - 8,
      -high + 3,
      half,
      -10,
      half - 14,
      0,
      18 - at,
      -2,
      -at,
      TAIL,
      -14 - at,
      -2,
      -half + 8,
      0,
    ]) // prettier-ignore
    .fill({ color: "#2a1650", alpha: 0.95 })
    .stroke({ color: INK, width: 11, join: "round" })
    .stroke({ color: "#e8a02e", width: 4, join: "round" })
  const plate = new Container({ children: [pane, text] })
  pane.x = at
  text.x += at
  return plate
}

export const createLordSays = () => {
  const view = new Container()
  let plate: Container | null = null
  let foe: Foe | null = null
  let age = 0
  return {
    view,
    step(run: Run) {
      const line = saidIn(run)
      const { foes } = run.rooms[run.at]
      const speaker = line && foes.find(({ kind }) => kind === line.by)
      if (speaker !== foe) {
        plate?.destroy({ children: true })
        plate = null
        foe = speaker ?? null
        age = 0
      }
      if (!line || !foe || run.freeze > 0 || run.revenge) return
      const { says, plate: own } = line
      const { from, until, over } = own
      age += 1
      if (!plate && age === from) {
        plate = createPlate({ ...own, says }, foe.x)
        view.addChild(plate)
      }
      if (!plate) return
      // Nothing is said over a wind-up.
      if (foe.mood === "windup") age = Math.max(age, until)
      const come = Math.min(1, (age - from) / COMES)
      const go = Math.max(0, Math.min(1, (until + GOES - age) / GOES))
      plate.visible = go > 0 && turns.ask("lord", "danger", says)
      plate.alpha = go
      plate.scale.set(1 + 0.5 * (1 - come) * come, come)
      plate.position.set(foe.x, foe.y - foe.height - over)
    },
  }
}

const TITLES: Readonly<Record<IdeaOf<"dryingLoft">, string>> = {
  elastic: "“I have had elastic sewn in.”",
  springs: "“I have had the floor sprung.”",
}
/** She says it as she honks. Over her name, it is clear of the "!" at her first attack. */
const TITLE = { from: 84, comes: 14, until: 226, goes: 24, y: 172 }

/** What the Eiderdowager says, behind all that fights. */
export const createTitle = (idea: keyof typeof TITLES) => {
  const view = words(TITLES[idea], STAGE_WIDTH / 2, TITLE.y, {
    size: 52,
    color: "#fff0d0",
    hasEdge: true,
  })
  view.alpha = 0
  let steps = 0
  return {
    view,
    step(run: Run) {
      steps += 1
      const come = (steps - TITLE.from) / TITLE.comes
      const go = (TITLE.until - steps) / TITLE.goes
      // Whoever she remembers comes first.
      view.alpha = run.revenge ? 0 : Math.max(0, Math.min(1, come, go))
    },
  }
}
