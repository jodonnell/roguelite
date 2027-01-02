import type { Container } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { Tools } from "../effects/show"
import type { Glass } from "../glass/paintPart"
import type { HeroGlass } from "../heroes/figure"
import { type Change, hold, layDown, MOVES, type Moves } from "../heroes/moves"

/** What is seen of a weapon outside of the hands that hold it. */
export type Scene = Readonly<{
  /** Behind the hero, and before it. */
  behind: Container
  before: Container
  /** Called after each step, also while all stands still. */
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>
type Craft = GameEvent & { type: "craft" }

/** A weapon of glass, as large as it is in the hand of its hero. */
export type WeaponLook = Readonly<{
  /** Held at 0, 0 and pointing right, and how far away its tip is. */
  glass: Glass
  length: number
  /** How large it is in the hand, if not as it is painted. */
  size?: number
  /** The panes that it leaves behind. */
  bladeLight: readonly string[]
  /** It is thrust and not swung, so its light goes straight ahead. */
  isThrust?: boolean
  /** It is held before the body, as it would be hidden behind it. */
  isInFront?: boolean
  /** What can be in it, and where the middle of that is. */
  load?: Readonly<{ glass: Glass; x: number; y: number }>
  /** How it is swung, and how it strikes up, if not as the hero's own weapon is. */
  swings?: Moves["swings"]
  highSwing?: Moves["highSwing"]
  /** It guards the hero as it is drawn back, so it is seen there in each blow of its own. */
  guardsAs?: Change
  /** How it is carried, where that is not as the hero's own weapon is. */
  carried?: Readonly<{ standing?: Change; moving?: Change }>
  /** How it is held just now, if not as ever. */
  heldAs?: (run: Run) => Change | null
  /** What it looks like by what has become of it. The first is `glass` itself. */
  stages?: Readonly<{
    of: (run: Run) => number
    all: readonly Readonly<{ glass: Glass; length: number }>[]
  }>
  /** What of it is seen elsewhere, and all that has to be painted for that. */
  scene?: Readonly<{ pictures: readonly Glass[]; create: () => Scene }>
  /** How what only it does is shown, by the word of the "craft" event. */
  crafts?: Readonly<
    Record<string, (event: Craft, tools: Tools, run: Run) => void>
  >
}>

/** How far below the feet its tip is in a plunge, and how deep it sinks in. */
const PLUNGE_UNDER = 60
const SUNK = 12
/** The hands are never lower than this. */
const HANDS_AT = -58

/** Straight down with its tip at `foot`, and both hands on it in front. */
const pointDown = (x: number, foot: number, length: number): Change => {
  const y = Math.min(HANDS_AT, foot - length)
  const hands = Math.max(-108, y)
  return {
    ...hold(x, y, Math.PI / 2),
    nearHandX: x,
    nearHandY: hands,
    farHandX: x - 4,
    farHandY: hands + 14,
  }
}

/** Puts another weapon into the hands of a hero. */
export const armWith = (hero: HeroGlass, look: WeaponLook): HeroGlass => {
  const { armed, ...own } = hero
  const base = armed ?? own
  const { other } = base
  return {
    ...holding(base, look),
    other: other && { ...other, glass: holding(other.glass, look) },
  }
}

const holding = (
  hero: HeroGlass,
  {
    glass,
    length,
    size = 1,
    bladeLight,
    isThrust,
    isInFront,
    load,
    swings,
    highSwing,
    carried,
    guardsAs,
    heldAs,
    stages,
  }: WeaponLook,
): HeroGlass => {
  const own: Moves = { ...MOVES, ...hero.moves }
  const { swingOf } = own
  const guarding: Moves["swingOf"] = (run) => {
    const swing = swingOf?.(run)
    return swing ? { ...swing, windup: { ...swing.windup, ...guardsAs } } : null
  }
  const thick = Math.max(
    ...glass.flatMap(({ points }) => points.filter((_, i) => i % 2 === 1)),
  )
  /** What it does with its body only: the weapon stays where it is as it stands. */
  const asStanding = (change: Change): Change => {
    const { weaponX, weaponY, weaponTurn, nearHandX, nearHandY } = own.idle(0)
    const held = { weaponX, weaponY, weaponTurn, nearHandX, nearHandY }
    return { ...change, ...held, ...carried?.standing }
  }
  const movesWith = (long: number): Moves => ({
    ...own,
    idle: (time) => ({ ...own.idle(time), ...carried?.standing }),
    running: (stride) => ({ ...own.running(stride), ...carried?.moving }),
    rising: { ...own.rising, ...carried?.moving },
    dashing: { ...own.dashing, ...carried?.moving },
    top: own.top && { ...own.top, ...carried?.moving },
    stopping: own.stopping && asStanding(own.stopping),
    landedHard: own.landedHard && asStanding(own.landedHard),
    ...(swings && { swings }),
    highSwing: highSwing ?? own.highSwing,
    swingOf: guardsAs ? guarding : swingOf,
    plungeWindup: {
      ...own.plungeWindup,
      ...pointDown(8, PLUNGE_UNDER - 56, long),
    },
    plunging: { ...own.plunging, ...pointDown(6, PLUNGE_UNDER, long) },
    slammed: { ...own.slammed, ...pointDown(58, SUNK, long) },
    fallen: layDown(own.fallen, 40, thick * size),
  })
  return {
    ...hero,
    moves: movesWith(length * size),
    heldAs,
    weaponStages: stages && {
      of: stages.of,
      all: stages.all.map((stage) => ({
        ...stage,
        moves: movesWith(stage.length * size),
      })),
    },
    weapon: glass,
    weaponBare: undefined,
    loose: hero.loose?.filter(({ on }) => on !== "weapon"),
    // The lamp hung on its own.
    ...(hero.glow && { glow: { ...hero.glow, lamp: undefined } }),
    weaponLength: length,
    weaponScale: size,
    weaponLoad: load,
    isThrust,
    isWeaponInFront: isInFront,
    farWeapon: undefined,
    cover: undefined,
    bladeLight,
  }
}
