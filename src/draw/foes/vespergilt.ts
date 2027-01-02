import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import {
  isBat as hasShapeOfBat,
  isDesperate,
  RINGS_BEFORE,
  windupOf,
} from "@/src/sim/foes/vespergilt"
import { mix } from "../between"
import { KEEPSAKES } from "../hunter/keepsakes"
import { BELLIES, bellyOf, fullnessOf, LACES, lacesOf } from "../hunter/purse"
import type { FoeGlass } from "./figure"
import { IDLES, RESTS, STRIKES, WINDUPS } from "./vespergiltActs"
import * as glass from "./vespergiltGlass"
import {
  type Act,
  CALM,
  createActor,
  type Face,
  lay,
  type Stance,
} from "./vespergiltRig"

const SCALE = 0.84
const DOWN = Math.PI / 2

/** What it has on of the heir that it felled last, or of the one so many before. */
const keptFrom = (before: number) => ({
  looks: KEEPSAKES,
  wears: ({ hoard }: Foe) => hoard?.kept.at(-1 - before)?.hero,
})
/** What it throws is in its hand first, and then not there until it is back. */
const isThrown = ({ attack, mood }: Foe) =>
  attack === "throw" && mood !== "rest"
const onHead = keptFrom(0)
const held: FoeGlass["parts"][string] = {
  ...onHead,
  on: "nearHand",
  at: [0, 34],
  wears: (foe) =>
    isThrown(foe) && foe.mood === "windup" ? onHead.wears(foe) : undefined,
}
/** A thing that hangs from its cloak by its top, and swings. */
const trophy = (
  on: string,
  at: readonly [number, number],
  before: number,
): FoeGlass["parts"][string] => ({
  on,
  at,
  late: 0.5,
  hangs: true,
  ...keptFrom(before),
  wears: (foe) =>
    before < (foe.out ?? 0) ? undefined : keptFrom(before).wears(foe),
})
/** How much smaller those are than the one on its head. */
const SMALLER = -0.36
const SMALL = { wide: SMALLER, tall: SMALLER }

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moment = Parameters<Stirs>[0]

/** What is remembered of each from step to step. */
type Memory = {
  act: ReturnType<typeof createActor>
  face: Face
  isBat: boolean
  /** Where the middle and the lower edge of its box were, and how high that was. */
  middle: number
  bottom: number
  height: number
  /** It changes its box at once. What is drawn comes after, from so far away. */
  slips: { middle: number; bottom: number }
  /** How far the bat leans into the way that it flies. */
  leans: number
}
const memories = new WeakMap<Foe, Memory>()
const memoryOf = (foe: Foe): Memory => {
  const found = memories.get(foe)
  if (found) return found
  const made: Memory = {
    act: createActor(),
    face: CALM,
    isBat: hasShapeOfBat(foe),
    middle: foe.y - foe.height / 2,
    bottom: foe.y,
    height: foe.height,
    slips: { middle: 0, bottom: 0 },
    leans: 0,
  }
  memories.set(foe, made)
  return made
}
const faceOf = (part: keyof Face) => (foe: Foe) => memoryOf(foe).face[part]

/** It has just seen the hero, or the hero it. */
const isStaring = (foe: Foe) => hasShapeOfBat(foe) && !!foe.hunt?.notices

/** How it is as it lets go of the hero: out of breath, and in no hurry at all. */
const isTired = (foe: Foe) =>
  hasShapeOfBat(foe) && foe.mood === "idle" && foe.hunt?.goes === "lost"

const actOf = (foe: Foe): readonly [string, Act] => {
  const { mood, attack } = foe
  const acts = { windup: WINDUPS, strike: STRIKES, rest: RESTS }[mood as string]
  const act = acts?.[attack]
  if (act) return [`${mood} ${attack}`, act]
  const flown = isStaring(foe) ? "notices" : isTired(foe) ? "tired" : ""
  const name = hasShapeOfBat(foe) ? flown : "stands"
  return [name, IDLES[name]]
}

/** From 0 up to 1 and down again, between two times of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 4 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

/** Great wings beat slowly: down with all its weight, and up again folded. */
const BEAT = 0.2
const flies = (
  s: Stance,
  { foe, time, ahead, down }: Moment,
  memory: Memory,
) => {
  const isWeary = isTired(foe)
  // Out of breath it sinks, and heaves itself up again with two quick beats.
  const part = (time / 58) % 1
  const phase = isWeary ? Math.min(1, part * 2) * Math.PI * 4 : time * BEAT
  const beat = Math.sin(phase + 0.5 * Math.sin(phase))
  // While it stares its wings only tremble.
  const calm = isStaring(foe) ? 0.16 : 0.62
  const strong = isWeary ? (part < 0.5 ? 0.55 : 0.1) : calm
  s.nearUp += beat * strong + 0.1
  s.farUp += beat * strong + 0.1
  const folds = Math.max(0, Math.cos(phase)) * 0.75 * strong
  s.nearFold += folds
  s.farFold += folds
  s.y += (isWeary ? -Math.sin(part * Math.PI * 2) * 14 : 0) + beat * 9
  memory.leans = mix(memory.leans, clamp(ahead * 0.075, -0.3, 0.42), 0.1)
  s.lean += memory.leans
  s.head += memory.leans * 0.4 - beat * 0.05 + clamp(down * 0.03, -0.2, 0.2)
  s.headY += beat * 4
  s.nearX -= memory.leans * 34 + beat * 3
  s.farX -= memory.leans * 34 - beat * 3
}

/** What it does while it stands there, and has all the time in the world. */
const COUNTS = 300
const waits = (s: Stance, { foe, time }: Moment, memory: Memory) => {
  const sway = Math.sin(time * 0.06)
  s.hipX += sway * 3
  s.lean += sway * 0.03
  s.hipY += 2 + Math.sin(time * 0.12) * 2
  s.head += Math.sin(time * 0.06 - 0.8) * 0.06
  // The coin goes round and round between its fingers.
  s.farHand += Math.sin(time * 0.3) * 0.5
  s.nearHand += Math.sin(time * 0.3 + 1.4) * 0.3
  const isCalm = clamp(foe.moodSteps / 20 - 1.6, 0, 1)
  if (isCalm === 0) return
  // It bites on a coin with its tooth of gold, listens to its belly, and looks round.
  const at = foe.moodSteps % COUNTS
  const bites = during(at, 40, 120) * isCalm
  const pats = during(at, 140, 220) * isCalm
  const looks = during(at, 230, 290) * isCalm
  s.far = mix(s.far, -2.5, bites)
  s.farFar = mix(s.farFar, 0.62, bites)
  s.head += bites * 0.16 - looks * 0.24 + pats * 0.22
  s.headY += pats * 8
  s.near += pats * Math.sin(time * 0.4) * 0.3
  s.swell += pats * Math.sin(time * 0.4) * 0.05
  s.lookX -= looks * 2
  s.ears += looks - pats * 0.5
  if (bites > 0.5) memory.face = { ...memory.face, mouth: "grit", eyes: "sly" }
  if (pats > 0.5) memory.face = { ...memory.face, eyes: "shut" }
}

/** One hand after the other sweeps up what lies there, and its legs run after them. */
const crawls = (s: Stance, { foe, time }: Moment) => {
  const grabs = Math.sin(time * 0.42)
  const part = clamp(foe.moodSteps / 10 - 1.4, 0, 1)
  s.near += grabs * 0.6 * part
  s.far -= grabs * 0.6 * part
  s.nearFar -= Math.max(0, Math.cos(time * 0.42)) * 0.24 * part
  s.farFar -= Math.max(0, -Math.cos(time * 0.42)) * 0.24 * part
  s.nearX += grabs * 20 * part
  s.farX -= grabs * 20 * part
  s.nearY += Math.max(0, Math.cos(time * 0.42)) * 12 * part
  s.farY += Math.max(0, -Math.cos(time * 0.42)) * 12 * part
  s.head += grabs * 0.16 * part
  s.hipY += Math.abs(grabs) * 5 * part
}

/** Out of breath, all of it goes up and down, and each part a little after the last. */
const pants = (s: Stance, { foe }: Moment) => {
  const { attack, moodSteps } = foe
  const breath = Math.sin(moodSteps * 0.26)
  s.hipY += breath * 3
  s.swell += breath * 0.06
  s.head += Math.sin(moodSteps * 0.26 - 0.9) * 0.09
  s.near += Math.sin(moodSteps * 0.26 - 1.3) * 0.08
  s.nearUp += Math.sin(moodSteps * 0.26 - 1.6) * 0.08
  s.farUp += Math.sin(moodSteps * 0.26 - 1.8) * 0.08
  const isUpended = attack === "drop" ? moodSteps < 31 : moodSteps < 18
  if (isUpended && ["rush", "turns", "drop"].includes(attack)) {
    // Its legs haven't heard yet that it is over.
    const kicks = Math.sin(moodSteps * 0.62)
    s.nearX += kicks * 20
    s.farX -= kicks * 20
    s.nearY -= Math.max(0, -kicks) * 20
    s.farY -= Math.max(0, kicks) * 20
    s.nearToe += kicks * 0.5
    s.farToe -= kicks * 0.5
    if (attack === "drop") s.spin += Math.sin(moodSteps * 0.5) * 0.07
  }
  if (attack === "purse" || attack === "bites") {
    // A hiccup, and another one.
    const since = (moodSteps + 4) % 19
    const jumps = moodSteps < 50 ? Math.exp(-since * 0.45) : 0
    s.hipY -= jumps * 12
    s.headY -= jumps * 10
    s.ears += jumps * 1.2
    s.swell += jumps * 0.2
  }
}

/** What it holds back is felt in all of it, more and more. At the last sign it is still. */
const strains = (s: Stance, { foe, time }: Moment) => {
  const { attack, moodSteps } = foe
  const lasts = windupOf(foe)
  if (lasts === 0) {
    if (attack === "dons" && moodSteps > 19 && moodSteps < 37) {
      // Something in the purse is much too large for it.
      const kicks =
        Math.sin(moodSteps * 1.1) * clamp((moodSteps - 19) / 14, 0, 1)
      s.spin += kicks * 0.26
      s.wide += Math.sin(moodSteps * 0.8) * 0.13
      s.tall -= Math.sin(moodSteps * 0.8) * 0.13
    }
    if (attack === "baits") {
      // It whistles, and a foot beats the time.
      s.farToe -= Math.max(0, Math.sin(time * 0.34)) * 0.5
      s.head += Math.sin(time * 0.17) * 0.07
    }
    return
  }
  if (lasts - moodSteps < RINGS_BEFORE) return
  const held = clamp(moodSteps / 20 - 1.1, 0, 1)
  const shakes = Math.sin(time * 1.5) * held
  s.near += shakes * 0.03
  s.far -= shakes * 0.03
  s.nearUp += Math.sin(time * 0.8) * held * 0.05
  s.farUp += Math.sin(time * 0.8 + 0.6) * held * 0.05
  if (attack === "rush" || attack === "turns") {
    // It treads from paw to paw, as a cat does before it leaps.
    const treads = Math.sin(time * 0.5) * held
    s.hipX += treads * 5
    s.lean += treads * 0.025
    s.nearX += Math.max(0, treads) * 10
    s.near += treads * 0.1
    s.far -= treads * 0.1
  } else if (attack === "drop") {
    s.spin += Math.sin(moodSteps * 0.17) * 0.16 * held
  } else if (attack === "rain") {
    s.spin += Math.sin(moodSteps * 0.7) * 0.1 * held
    s.swell += Math.sin(moodSteps * 0.7) * 0.06 * held
  } else if (attack === "purse" || attack === "bites") {
    s.lining += Math.sin(time * 0.5) * 0.025 * held
    s.swell += Math.sin(time * 0.5) * 0.05 * held
  } else {
    s.farY += Math.sin(time * 0.3) * 4 * held
  }
}

/** What it holds was painted for a longer purse. */
const FITS = { wide: -0.14, tall: -0.42 }
const FADES = 0.8

const stirs: Stirs = (moment) => {
  const { foe } = moment
  const memory = memoryOf(foe)
  const middle = foe.y - foe.height / 2
  if (foe.height !== memory.height) {
    memory.slips.middle += memory.middle - middle
    memory.slips.bottom += memory.bottom - foe.y
  }
  memory.slips.middle *= FADES
  memory.slips.bottom *= FADES
  Object.assign(memory, { middle, bottom: foe.y, height: foe.height })

  const [name, act] = actOf(foe)
  const { stance, face, isBat } = memory.act(
    name,
    act,
    foe.moodSteps,
    windupOf(foe),
  )
  // What goes on by itself comes on top, and isn't to be there in the next step.
  const s = { ...stance }
  memory.face = face
  memory.isBat = isBat
  if (foe.mood === "windup") strains(s, moment)
  else if (isBat && foe.mood === "idle") flies(s, moment, memory)
  else if (foe.attack === "stung") crawls(s, moment)
  else if (foe.mood === "rest" && foe.attack !== "sheds") pants(s, moment)
  else if (name === "stands") waits(s, moment, memory)

  // The more it holds, the rounder it is.
  s.swell += fullnessOf(foe) * 0.42
  const at = middle + memory.slips.middle
  const floor = (foe.y + memory.slips.bottom - at) / SCALE
  s.y += (at - foe.y) / SCALE
  return {
    ...lay(s, { floor, isBat }),
    belly: FITS,
    laces: FITS,
    second: SMALL,
    third: SMALL,
  }
}

/**
 * The hunter: a purse that got tired of waiting to be filled. Its wings are what the
 * purse is made of, and all its gold is on the inside. As a bat it is nearly all wing.
 */
export const vespergilt: FoeGlass = {
  scale: SCALE,
  gives: 0.6,
  tells: true,
  guards: ["farWing", "nearWing"],
  parts: {
    streak: { isSeldom: true, isLost: true, light: "#ffc62e", glass: glass.streak }, // prettier-ignore
    farSail: { points: 0, glass: glass.armOfWing(1) },
    farTip: { on: "farSail", at: glass.WRIST, isBehind: true, late: 0.22, points: 0.6, glass: glass.handOfWing(1) }, // prettier-ignore
    nearSail: { points: Math.PI, glass: glass.armOfWing(-1) },
    nearTip: { on: "nearSail", at: [-glass.WRIST[0], glass.WRIST[1]], isBehind: true, late: 0.22, points: Math.PI - 0.6, glass: glass.handOfWing(-1) }, // prettier-ignore
    lining: { glass: glass.lining, isSeldom: true },
    farThigh: { points: DOWN, glass: glass.thigh },
    farShin: { on: "farThigh", at: [0, 46], points: DOWN, glass: glass.shin },
    farShoe: { on: "farShin", at: [0, 42], glass: glass.shoe },
    nearThigh: { points: DOWN, glass: glass.thigh },
    nearShin: { on: "nearThigh", at: [0, 46], points: DOWN, glass: glass.shin },
    nearShoe: { on: "nearShin", at: [0, 42], glass: glass.shoe },
    body: {},
    farWing: { on: "body", at: [23, -73], late: 0.3, points: DOWN, glass: glass.wing(1) }, // prettier-ignore
    nearWing: { on: "body", at: [-23, -73], late: 0.3, points: DOWN, glass: glass.wing(-1) }, // prettier-ignore
    sack: { on: "body", glass: glass.sack },
    belly: { on: "sack", at: [0, -66], looks: BELLIES, wears: bellyOf },
    laces: { on: "sack", at: [0, -66], looks: LACES, wears: lacesOf },
    // Two at most, one on each side: with four, nobody saw its hands or its purse.
    second: trophy("nearWing", [-36, 78], 1),
    third: trophy("farWing", [38, 74], 2),
    nearCord: { on: "body", at: [-8, -62], late: 0.45, hangs: true, glass: glass.cord }, // prettier-ignore
    farCord: { on: "body", at: [10, -62], late: 0.55, hangs: true, glass: glass.cord }, // prettier-ignore
    farSleeve: { on: "body", at: [27, -62], points: DOWN, glass: glass.sleeve },
    farCuff: { on: "farSleeve", at: [0, 42], points: DOWN, glass: glass.cuff },
    farHand: { on: "farCuff", at: [0, 42], points: DOWN, late: 0.1, looks: { idle: glass.hands.grip, ...glass.hands }, wears: faceOf("farHand") }, // prettier-ignore
    nearSleeve: { on: "body", at: [-27, -62], points: DOWN, glass: glass.sleeve }, // prettier-ignore
    nearCuff: { on: "nearSleeve", at: [0, 42], points: DOWN, glass: glass.cuff }, // prettier-ignore
    nearHand: { on: "nearCuff", at: [0, 42], points: DOWN, late: 0.1, looks: { idle: glass.hands.grip, ...glass.hands }, wears: faceOf("nearHand") }, // prettier-ignore
    held,
    ruff: { on: "body", at: [0, -64], late: 0.06, glass: glass.ruff },
    head: { on: "body", at: [0, -127], late: 0.06 },
    farEar: { on: "head", at: [36, -22], isBehind: true, late: 0.16, glass: glass.ear(1) }, // prettier-ignore
    nearEar: { on: "head", at: [-34, -22], isBehind: true, late: 0.16, glass: glass.ear(-1) }, // prettier-ignore
    skull: { on: "head", glass: glass.skull },
    newest: {
      ...onHead,
      on: "skull",
      at: [1, -36],
      late: 0.1,
      wears: (foe) =>
        isThrown(foe) || foe.out ? undefined : onHead.wears(foe),
    },
    eyes: {
      on: "skull",
      blinks: true,
      looks: {
        idle: glass.eyesIn("calm"),
        calm: glass.eyesIn("calm"),
        sly: glass.eyesIn("sly"),
        wide: glass.eyesIn("wide"),
        angry: glass.eyesIn("angry"),
        tired: glass.eyesIn("tired"),
        dazed: glass.eyesIn("dazed"),
        shut: glass.eyesIn("shut"),
        greedy: glass.greedy,
      },
      wears: faceOf("eyes"),
    },
    mouth: {
      on: "skull",
      looks: {
        idle: glass.smirk,
        smirk: glass.smirk,
        oh: glass.open(7),
        hiss: glass.open(13),
        maw: glass.maw,
        pants: glass.pants,
        grit: glass.grit,
      },
      wears: faceOf("mouth"),
    },
    plaster: {
      on: "skull",
      looks: { idle: glass.plaster },
      wears: (foe) => (isDesperate(foe) ? "idle" : undefined),
    },
    glints: { on: "skull", isSeldom: true, isLost: true, light: "#ffd45a", glass: glass.glints }, // prettier-ignore
    pouch: { isSeldom: true, isLost: true, glass: glass.pouch },
    peeps: { on: "pouch", isSeldom: true, isLost: true, glass: glass.peeps },
    clap: { isSeldom: true, isLost: true, light: "#ffc62e", glass: glass.clap },
    arc: { isSeldom: true, isLost: true, light: "#ffc62e", glass: glass.arc },
  },
  poses: {
    idle: { pose: {} },
    windup: { pose: {} },
    strike: { pose: {} },
    rest: { pose: {} },
  },
  stirs,
  glow: { color: "#8a5ad8", floor: "#ffc04a" },
  scatters: 1.8,
  splinters: glass.COLORS,
}
