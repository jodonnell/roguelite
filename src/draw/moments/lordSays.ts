import { Container, Graphics } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { IdeaName, IdeaOf } from "@/src/sim/ideas"
import type { Run } from "@/src/sim/state"
import { INK } from "../look"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"

/*
 * The one line with which a lord tells that this time will be another. Most say it on a
 * plate over their heads, and it is gone before their first blow. The Eiderdowager says
 * hers to the whole hall. The Tollcrab shouts (`effects/antics.ts`), and the Stenotaph
 * writes (`inkIdeas.ts`).
 */

type Plate = Readonly<{
  by: FoeName
  says: string
  size: number
  /** So high over its head. */
  over: number
  /** From this step on, and until it begins to go. */
  from: number
  until: number
  /** It gives way to what stands in the middle of the hall. */
  isAside?: boolean
}>
const HUFFKIN = {
  by: "huffkin",
  size: 38,
  over: 96,
  from: 26,
  until: 134,
} as const
const HUNDREDWIGHT = {
  by: "hundredwight",
  size: 46,
  over: 128,
  from: 8,
  until: 150,
  isAside: true,
} as const

const PLATES: Readonly<Partial<Record<IdeaName, Plate>>> = {
  rope: { ...HUFFKIN, says: "This time, you skip!" },
  umbrella: { ...HUFFKIN, says: "Make it rain, Dame! I brought this." },
  bowls: { ...HUNDREDWIGHT, says: "I have taken up bowling." },
  plumb: {
    ...HUNDREDWIGHT,
    says: "This is Plumb. Even I look up to Plumb.",
  },
}

const COMES = 8
const GOES = 14
const TAIL = 24
const PAD = { x: 30, y: 18 }
/** What stands in the middle of a hall stays free. */
const MIDDLE = 70

const plateIn = ({ idea }: Run) => (idea && PLATES[idea]) || null

/** So many words on a plate, with a tail to who says them. */
export const createPlate = (
  { says, size, isAside }: Pick<Plate, "says" | "size" | "isAside">,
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
      const line = plateIn(run)
      const { foes } = run.rooms[run.at]
      const speaker = line && foes.find(({ kind }) => kind === line.by)
      if (speaker !== foe) {
        plate?.destroy({ children: true })
        plate = null
        foe = speaker ?? null
        age = 0
      }
      if (!line || !foe || run.freeze > 0 || run.revenge) return
      const { says, from, until, over } = line
      age += 1
      if (!plate && age === from) {
        plate = createPlate(line, foe.x)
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
