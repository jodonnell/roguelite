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
    /** It is held up as high as a jump. */
    isAloft?: true
  }>[]
  beats: readonly Beat[]
  /** The step in which something hits the hero. */
  hurtAt?: number
  /** The step in which all of them attack. */
  attacksAt?: number
  /** The steps in which something flies at the hero, for its knack to catch. */
  catches?: readonly number[]
  /** The part of its health that the hero has. Its health is only seen then. */
  health?: number
  hasSpell?: true
  /** What it carries, if that matters. */
  gold?: number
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
  answeringMirror: {
    foes: [{ away: 3.6 }, { away: 6.4, kind: "puddlewick" }],
    beats: [[34], [2, "right", "dash"], [100]],
    // It draws back, and is met in the middle of its attack.
    attacksAt: 14,
  },
  bosunsWhistle: {
    foes: [{ away: 1.6 }, { away: 5 }, { away: 6.6, kind: "puddlewick" }],
    beats: [[20], [2, "spell"], [40], [36, "right"], [150]],
  },
  barelyUsedChandelier: {
    foes: [{ away: 2 }, { away: 5.6, kind: "puddlewick" }],
    beats: [
      [16],
      [2, "attack"],
      [26],
      [40, "spell"],
      [26, "right"],
      [40],
      [2, "spell"],
      [60],
    ],
  },
  bottledSunset: {
    foes: [{ away: 3 }, { away: 5.4, kind: "puddlewick" }, { away: 7.6 }],
    beats: [[210]],
  },
  cellarHatch: {
    foes: [{ away: 0.9 }, { away: -1.4, kind: "puddlewick" }],
    beats: [[16], [2, "spell"], [30, "right"], [6], [2, "attack"], [110]],
  },
  clingingDough: {
    foes: [{ away: 4, isAwake: true }, { away: 7 }],
    beats: [[16], [2, "spell"], [70], [14, "attack"], [80]],
  },
  catsHelp: {
    // One that only stands there would be drawn back out of her reach.
    foes: [
      { away: 6, isAwake: true },
      { away: 7.6, kind: "puddlewick" },
      { away: 9 },
    ],
    beats: [[16], [2, "spell"], [32], [2, "spell"], [44], ...swings(1), [80]],
  },
  cheeseWire: {
    foes: [{ away: 3.4 }, { away: 5.4, kind: "puddlewick" }, { away: 7.4 }],
    beats: [[16], [2, "spell"], [150]],
  },
  carouselTicket: {
    foes: [{ away: 6, kind: "puddlewick" }],
    beats: [[12], [2, "right", "spell"], [175, "right"]],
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
  cometOnALeash: {
    foes: [{ away: 2.1 }, { away: 6 }, { away: 7.8, kind: "puddlewick" }],
    beats: [[110], [2, "right", "dash"], [90]],
  },
  darningNeedle: {
    foes: [{ away: 1.6 }, { away: 6.4 }],
    beats: [[20], ...swings(1), [40, "right"], ...swings(3), [50]],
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
  flightyCarpet: {
    foes: [{ away: 3.2 }, { away: 5.4, kind: "puddlewick" }],
    beats: [
      [16],
      [15, "right", "jump"],
      [2, "right", "dash"],
      [54],
      [12, "left", "jump"],
      [90],
    ],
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
  homesickString: {
    foes: [{ away: 6.4 }, { away: 3.4, kind: "puddlewick" }],
    beats: [
      [10],
      [38, "spell"],
      [12],
      [2, "attack"],
      [84],
      [2, "attack"],
      [84],
    ],
  },
  hotButter: {
    foes: [{ away: 3 }, { away: 5.6, kind: "puddlewick" }, { away: 8 }],
    beats: [[24], [66, "spell"], [70]],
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
  knightsThimble: {
    foes: [{ away: 2.8 }, { away: 4.8, kind: "puddlewick" }],
    beats: [[16], ...swings(1), [2, "spell"], [36], [2, "spell"], [40]],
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
  oneSkittle: {
    foes: [{ away: 1.6 }, { away: 4, kind: "puddlewick" }, { away: 6.6 }],
    beats: [[20], ...swings(1), [90], ...swings(1), [70]],
  },
  olderSister: {
    foes: [{ away: -2.4 }, { away: 2.4 }, { away: 3.8, kind: "puddlewick" }],
    beats: [[20], [2, "spell"], [40], ...swings(4), [40]],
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
  prizePumpkin: {
    foes: [{ away: 1.6 }, { away: 3.4, kind: "puddlewick" }, { away: 7 }],
    beats: [[16], ...swings(1), [100], ...swings(1), [90]],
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
  skyNail: {
    foes: [
      { away: 1.7, isAloft: true },
      { away: 5, kind: "puddlewick" },
    ],
    beats: [[20], [16, "jump"], ...swings(5, 30), [70]],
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
  spilledBreakfast: {
    foes: [{ away: 2 }, { away: 6.4, isAwake: true }],
    beats: [[16], [2, "attack"], [26], [34, "spell"], [160]],
  },
  tableForOne: {
    foes: [{ away: 1.9 }],
    beats: [[20], ...swings(1), [60], ...swings(3), [40]],
    hurtAt: 60,
  },
  teacupStorm: {
    foes: [{ away: -2 }, { away: 2.4 }, { away: 6, kind: "puddlewick" }],
    beats: [[24], [2, "spell"], [90], [24, "left"], [40, "right"], [20]],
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
  welcomeMat: {
    foes: [{ away: 2.4 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[20], [20, "right", "jump"], [120, "jump"]],
    hasSpell: true,
  },
  tuningFork: {
    foes: [{ away: 1.6 }, { away: 4.4, kind: "puddlewick" }, { away: 7 }],
    beats: [[20], ...swings(3, 60), [40]],
  },
  wormWithAmbitions: {
    foes: [{ away: 7.4 }, { away: 9.6, kind: "puddlewick" }],
    beats: [[24], [2, "spell"], [56], [2, "attack"], [70]],
  },
  unhurriedClapper: {
    foes: [{ away: -2 }, { away: 2.2 }, { away: 4.6, kind: "puddlewick" }],
    beats: [[24], [92, "spell"], [80]],
    catches: [36, 66],
  },
  toastingFork: {
    foes: [{ away: 4 }, { away: 5.6, kind: "puddlewick" }],
    beats: [[16], [2, "right", "spell"], [80, "right"], [60]],
  },
  weathervaneShoe: {
    foes: [{ away: 4 }, { away: 6, kind: "puddlewick" }],
    beats: [[16], [2, "right", "spell"], [17, "right"], [75, "right", "jump"]],
  },
  shopkeepersThumb: {
    foes: [{ away: 1.6 }, { away: 5.4, kind: "puddlewick" }],
    beats: [[20], ...swings(4), [50]],
    gold: 240,
  },
  unclesSavings: {
    foes: [{ away: 3 }, { away: 5.4, kind: "puddlewick" }],
    beats: [[20], ...swings(2, 66), [120]],
    hurtAt: 160,
    gold: 420,
  },
  leakyBottle: {
    foes: [{ away: 1.6 }],
    beats: [[16], ...swings(3, 54), [150], ...swings(2, 54), [30]],
    health: 0.6,
  },
  tickingParcel: {
    foes: [{ away: -2.4 }, { away: 2 }, { away: 4.6, kind: "puddlewick" }],
    beats: [[20], ...swings(2), [58], [16, "jump"], [80]],
  },
}
