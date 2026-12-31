import type { FindName } from "@/src/sim/finds"
import type { FoeName } from "@/src/sim/foes"
import type { Input } from "@/src/sim/input"

/** For so many steps these keys are held. */
type Beat = readonly [steps: number, ...keys: (keyof Input)[]]

/** How a card shows what a find does: the hero does it, over and over. */
export type Scene = Readonly<{
  /** So many cells from the hero there is a foe. */
  foes: readonly Readonly<{
    kind?: FoeName
    away: number
    /** It falls by the first blow. */
    isWeak?: true
    /** It goes for the hero, and doesn't only stand there. */
    isAwake?: true
  }>[]
  beats: readonly Beat[]
  /** The step in which something hits the hero. */
  hurtAt?: number
  /** The part of its health that the hero has. Its health is only seen then. */
  health?: number
  hasSpell?: true
}>

const swings = (count: number, apart = 46): Beat[] =>
  Array.from({ length: count }, (): Beat[] => [
    [2, "attack"],
    [apart - 2],
  ]).flat()

export const scenes: Readonly<Record<FindName, Scene>> = {
  borrowedFace: {
    foes: [
      { away: 2, kind: "candleback" },
      { away: 7, kind: "candleback", isAwake: true },
      { away: 9, kind: "candleback", isAwake: true },
    ],
    beats: [[24], [2, "spell"], [150], [30, "attack"], [30]],
  },
  bottledSunset: {
    foes: [{ away: 3 }, { away: 5.4, kind: "puddlewick" }, { away: 7.6 }],
    beats: [[210]],
  },
  bouquetBoots: {
    foes: [{ away: 8.6 }],
    beats: [[16], [2, "spell"], [130], ...swings(2, 30), [50]],
  },
  clingingSeed: {
    foes: [{ away: 3.4 }, { away: 7, kind: "puddlewick" }],
    beats: [[20], [2, "spell"], [44], ...swings(2, 30), [2, "spell"], [90]],
  },
  conductorsBaton: {
    foes: [{ away: 8.4 }],
    beats: [
      [16],
      [2, "spell"],
      [40],
      [8, "left"],
      [2, "right", "spell"],
      [50],
      ...swings(3, 32),
      [50],
    ],
  },
  cellarHatch: {
    foes: [{ away: 0.9 }, { away: -1.4, kind: "puddlewick" }],
    beats: [[16], [2, "spell"], [30, "right"], [6], [2, "attack"], [110]],
  },
  clingingDough: {
    foes: [{ away: 4, isAwake: true }, { away: 7 }],
    beats: [[16], [2, "spell"], [70], [14, "attack"], [80]],
  },
  cometOnALeash: {
    foes: [{ away: 2.1 }, { away: 6 }, { away: 7.8, kind: "puddlewick" }],
    beats: [[110], [2, "right", "dash"], [90]],
  },
  dragonsLeftovers: {
    foes: [{ away: 3.4 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[20], ...swings(3), [40]],
  },
  duchessCushion: {
    foes: [{ away: -1.8 }, { away: 3 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[150]],
    hurtAt: 40,
  },
  eggshellCrown: {
    foes: [{ away: 1.6 }],
    beats: [[20], ...swings(3), [80]],
    hurtAt: 170,
  },
  greedyWishbone: {
    foes: [
      { away: 1.6, isWeak: true },
      { away: 4.5, isWeak: true },
      { away: 7 },
    ],
    beats: [
      [24],
      [2, "conjure"],
      [70],
      ...swings(1),
      [20],
      [2, "conjure"],
      [70],
    ],
    hasSpell: true,
  },
  guestBook: {
    foes: [
      { away: 1.6, isWeak: true },
      { away: 6.4, kind: "puddlewick" },
    ],
    beats: [[20], ...swings(1), [230]],
  },
  jamJarEcho: {
    foes: [{ away: -1.8 }, { away: 2.4 }, { away: 4.6, kind: "puddlewick" }],
    beats: [[34], [2, "conjure"], [90]],
    hasSpell: true,
  },
  jestersApplause: {
    foes: [{ away: 1.6 }],
    beats: [[20], ...swings(1), [2, "conjure"], [44], ...swings(3), [30]],
    hasSpell: true,
  },
  lastCandleEnd: {
    foes: [{ away: 1.6 }],
    beats: [[20], ...swings(1), [70], ...swings(3), [30]],
    hurtAt: 60,
    health: 0.55,
  },
  lateClock: {
    foes: [{ away: 1.6, isWeak: true }, { away: 6 }],
    beats: [[100], ...swings(1), [90]],
    hurtAt: 24,
    health: 0.8,
  },
  leftBehindShadow: {
    foes: [{ away: -1.6 }, { away: 1.5, kind: "puddlewick" }],
    beats: [[30], [2, "right", "dash"], [100]],
  },
  librariansShush: {
    foes: [
      { away: 5, isAwake: true },
      { away: 7, isAwake: true },
      { away: -2, isAwake: true },
    ],
    beats: [[44], [2, "conjure"], [150]],
    hasSpell: true,
  },
  moonInABucket: {
    foes: [{ away: 1.7 }, { away: 3, kind: "puddlewick" }],
    beats: [[20], ...swings(3), [80]],
  },
  movingGhost: {
    foes: [{ away: 5 }, { away: 7, kind: "puddlewick" }],
    beats: [[240]],
  },
  otherEnd: {
    foes: [{ away: 6.5 }],
    beats: [[40], [2, "spell"], [40], [40, "attack"], [40]],
  },
  pickledBees: {
    foes: [{ away: 1.6 }, { away: 5, kind: "puddlewick" }, { away: 7 }],
    beats: [[20], ...swings(4), [70]],
  },
  pottersApology: {
    foes: [
      { away: 1.6, isWeak: true },
      { away: 3.8, isWeak: true },
      { away: 6, isWeak: true },
      { away: 7.6, kind: "puddlewick" },
    ],
    beats: [[24], ...swings(1), [110]],
  },
  quarrelsomeKettle: {
    foes: [{ away: 0.9 }, { away: -1.6, kind: "puddlewick" }],
    beats: [[30], [2, "right", "dash"], [130]],
  },
  revolvingDoor: {
    foes: [{ away: -3 }, { away: 3 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[16], [2, "spell"], [26, "right"], [6], [120, "attack"], [40]],
  },
  runawaySails: {
    foes: [{ away: 2.4 }, { away: 5, kind: "puddlewick" }],
    beats: [
      [16],
      [100, "spell"],
      [60, "spell", "right"],
      [30, "spell", "up"],
      [90],
    ],
  },
  sockThunder: {
    foes: [{ away: -1.8 }, { away: 1.8 }, { away: 3.8, kind: "puddlewick" }],
    beats: [[20], [16, "jump"], [4], [50, "down", "attack"], [60]],
  },
  spareRoom: {
    foes: [{ away: 1.6 }, { away: -1.8 }, { away: 6.6, kind: "puddlewick" }],
    beats: [
      [16],
      [2, "spell"],
      [34, "right"],
      [6],
      [2, "attack"],
      [90],
      [2, "spell"],
      [70],
    ],
  },
  tableForOne: {
    foes: [{ away: 1.9 }],
    beats: [[20], ...swings(1), [60], ...swings(3), [40]],
    hurtAt: 60,
  },
  threeLeggedMetronome: {
    foes: [{ away: 1.6 }],
    beats: [[20], ...swings(6, 40), [20]],
  },
  upturnedPocket: {
    foes: [{ away: 5.4 }, { away: 7.4, kind: "moonbob" }],
    beats: [[50], [2, "spell"], [90]],
  },
  wrongMill: {
    foes: [{ away: 4 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[16], [2, "spell"], [120]],
  },
}
