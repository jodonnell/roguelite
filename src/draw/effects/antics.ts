import { isRecalling } from "../revenge/recalls"
import type { FoeName } from "@/src/sim/foes"
import { thrownBell } from "../furniture/thrownBell"
import { preloadGlass } from "../glass/part"
import { GOLD, INK_COLORS, SHOT_COLORS, WHITE } from "./look"
import { OIL } from "./partings"
import type { Shows, Tools } from "./show"

const CHICK = SHOT_COLORS.chick

const ECHO = SHOT_COLORS.hoot
const HAIR = SHOT_COLORS.seed.slice(0, 2)
const MOON = ["#ffe27a", "#fff7d2"]
const IRON = ["#7f96e8", "#e8ecff", "#ffc94a"]
const INKED = ["#7f96ff", "#dfe6ff"]
const STONY = ["#a9c6bd", "#e6fff0", "#7f96ff"]
const PAPER = ["#fff1d6", "#ffe2b4", "#dfe9ff"]
const SAYS = { color: "#dfe9ff", size: 0.85 }
/** Whom one has beaten twice has something to say. */
const REMEMBERS = { color: "#ffe08a", size: 0.9 }
/** Over the numbers of a blow, which are over his head. */
const LIFTED = 112
const FIRE = ["#ffb03a", "#fff0a0", "#ff8a2e"]
const ASH = ["#4a3440", "#8a6a70", "#ffb04a"]
const SHUSH = ["#fff0cc", "#a9b4ff"]
const CRUMBS = ["#ffb288", "#fff2c8", "#e88a78"]
const TAPE = ["#ffe04a", "#fff3b8"]

const BOLT = ["#fff6c8", "#ffd45a", "#bff4ff"]
const AIRY = ["#dff6ff", "#fff3d8", "#ffb27a"]
const SOOT = ["#6a5a8a", "#a89ac0", "#4a3a6a"]

const LAMPLIGHT = ["#ffd98a", "#fff6d0", "#ffb44a"]
const DUSK = ["#7f8cf0", "#c9d0ff"]

type At = Readonly<{ x: number; y: number }>

const NIGHTLY = ["#cfdcff", "#ffd878", "#fff8e2"]
const WOOLLY = ["#fffdf2", "#eee6ff", "#cfdcff"]
const over = ({ x, y }: At, by: number) => ({ x, y: y - by })

const TIN = ["#f0a040", "#fff2b0", "#a8c4f0"]
const CREAM = "#fff2d0"
/** Over the Bridegone's hat, and at his feet. */
const overHim = ({ x, y }: At) => ({ x, y: y - 168 })
const footOf = ({ x, y }: At) => ({ x, y: y + 92 })
const fallsFlat = (at: At, { crack, burst, dust, shakeBy }: Tools) => {
  crack(at, { way: 0, reach: 120, colors: [WHITE, ...TIN], count: 8 })
  burst(at, { count: 12, colors: TIN, vy: -8, speed: 10, size: 24, life: 34 })
  dust(footOf(at), { count: 8, speed: 8, size: 28, vy: -2 })
  shakeBy(12)
}

const WAXY = ["#d062b4", "#ffc4ec", "#8a2a88"]
const WATER = ["#8fe8f0", "#e8ffff", "#58c0c8"]
/** The Notarantula, as she reads, and as it is about her for once. */
const READS = { color: CREAM, size: 0.85 }
const GLAD = { color: "#ffe08a", size: 0.95 }
const overHer = ({ x, y }: At) => ({ x, y: y - 96 })
const isGiven = (at: At, { ring, glow, burst, shakeBy }: Tools) => {
  ring({ x: at.x, y: at.y + 120 }, 200, ["#ffd25a", WHITE], 16)
  glow(at, 260, "#ffd25a", 18)
  burst(at, { count: 14, colors: GOLD, vy: -9, speed: 9, size: 20 })
  shakeBy(12)
}
const CHINA = SHOT_COLORS.plate
const SILK = ["#f0ea9a", "#fff6c4", "#8a68d8"]
/** Over the Butlerfly, and what is on his hand. */
const overHead = ({ x, y }: At) => ({ x, y: y - 190 })
const atTray = ({ x, y }: At) => ({ x, y: y - 120 })

/** What foes do beside their moods, by the word that they have for it. */
const antics: Readonly<
  Partial<Record<FoeName, Record<string, (at: At, tools: Tools) => void>>>
> = {
  battledore: {
    swats(at, { crack, glow }) {
      glow(at, 90, "#ffb04a", 10)
      crack(at, { way: 0, reach: 60, colors: GOLD, count: 5 })
    },
    returned(at, { ring, burst, glow, say, shakeBy }) {
      ring(at, 90, ["#d9ff7a", WHITE], 12)
      glow(at, 130, "#d9ff7a", 12)
      burst(at, { count: 6, colors: CHICK, speed: 8, size: 18, life: 26 })
      say("peep!", { x: at.x, y: at.y - 56 }, { color: "#ffe04a", size: 0.7 })
      shakeBy(8)
    },
  },
  biter: {
    dips(at, { burst, ring }) {
      ring(at, 46, INK_COLORS, 10)
      burst(at, { count: 8, colors: INK_COLORS, vy: -6, speed: 4, size: 16 })
    },
  },
  candleback: {
    snores(at, { say }) {
      say("z z", at, { color: "#cfe0ff", size: 0.75 })
    },
    wakes(at, { ring, burst, glow }) {
      glow(at, 130, FIRE[0], 14)
      ring(at, 80, FIRE, 12)
      const sparks = { colors: FIRE, gravity: -0.05, life: 34 }
      burst(at, { count: 9, vy: -6, speed: 4, size: 14, ...sparks })
    },
  },
  dandelord: {
    puffs(at, { ring, burst, glow }) {
      ring(at, 110, HAIR, 14)
      glow(at, 120, "#ffffff", 10)
      burst(at, { count: 8, colors: HAIR, speed: 7, size: 18, life: 34 })
    },
    blown(at, { ring, burst, glow, say }) {
      ring(at, 100, HAIR, 12)
      glow(at, 150, "#d9ff7a", 12)
      burst(at, { count: 14, colors: HAIR, speed: 9, size: 20, life: 44 })
      say(
        "my hair!",
        { x: at.x, y: at.y - 66 },
        { color: "#cfeaff", size: 0.7 },
      )
    },
  },
  eavesdropper: {
    echoes(at, { ring }) {
      ring(at, 80, ECHO, 16)
    },
    startled(at, { ring, burst, glow, say, shakeBy }) {
      ring(at, 120, ECHO, 14)
      glow(at, 130, ECHO[0], 12)
      burst(at, { count: 8, colors: ECHO, speed: 9, size: 18, life: 28 })
      say("WHAT?!", { x: at.x, y: at.y - 74 }, { color: ECHO[0], size: 0.9 })
      shakeBy(7)
    },
  },
  insomniarch: {
    wakes(at, { ring, say }) {
      ring(over(at, -40), 150, NIGHTLY, 18)
      say("WHO is WALKING?", over(at, 20), { color: CREAM, size: 1.05 })
    },
    listens(at, { ring, say }) {
      ring(at, 90, NIGHTLY, 14)
      say("hm?", over(at, 90), { color: CREAM, size: 0.8 })
    },
    wonders(at, { ring, say }) {
      ring(at, 120, ["#ff7a3a", "#ffe0a0"], 12)
      // All of it is to be read, also at a wall.
      const x = Math.min(Math.max(at.x, 200), 1720)
      say("WHAT?!", { x, y: at.y - 90 }, { color: "#ffb27a", size: 0.95 })
    },
    shrugs: (at, { say }) =>
      say("Nobody.", over(at, 10), { color: CREAM, size: 0.85 }),
    deafened(at, { ring, burst, glow, crack, say, shakeBy }) {
      const ear = over(at, -40)
      ring(ear, 190, NIGHTLY, 20)
      glow(ear, 200, "#ffd878", 16)
      crack(ear, { way: 0, reach: 130, colors: GOLD, count: 8 })
      burst(ear, { count: 12, colors: NIGHTLY, vy: -5, speed: 10, size: 22 })
      say("My EAR!", over(at, 20), { color: "#ffe08a", size: 1.05 })
      shakeBy(11)
    },
    dozes(at, { burst, glow, say }) {
      glow(at, 190, "#cfdcff", 26)
      const wool = { colors: WOOLLY, gravity: -0.03, life: 60 }
      burst(at, { count: 10, vy: -3, speed: 4, size: 22, ...wool })
      say("z z z", over(at, 10), { color: "#cfe0ff", size: 1 })
    },
    loses: (at, { say }) =>
      say("Now I have to start again!", over(at, 10), {
        color: "#ffb27a",
        size: 0.85,
      }),
    counts: (at, { say }) =>
      say("One... two...", over(at, 10), { color: CREAM, size: 0.8 }),
    cracks(at, { ring, burst, crack, shakeBy }) {
      ring(at, 170, NIGHTLY, 18)
      crack(at, { way: 0, reach: 120, colors: [WHITE, ...GOLD], count: 8 })
      burst(at, { count: 16, colors: NIGHTLY, vy: -9, speed: 11, size: 26 })
      shakeBy(12)
    },
    snuffs(at, { dust, ring, shakeBy }) {
      dust(at, { count: 9, speed: 9, size: 28, vy: -2 })
      ring(at, 100, ["#ffe08a", "#fff6c0"], 10)
      shakeBy(9)
    },
    leaps: (at, { dust }) => dust(at, { count: 4, speed: 4, size: 18, vy: -1 }),
    rings(at, { ring, shakeBy }) {
      ring(at, 150, ["#ffd878", WHITE], 14)
      shakeBy(5)
    },
  },
  butlerfly: {
    wakes(at, { ring, say }) {
      ring(atTray(at), 70, CHINA, 14)
      say("Dinner! Send nothing back!", overHead(at), {
        color: CREAM,
        size: 1.05,
      })
    },
    serves(at, { ring }) {
      ring({ x: at.x, y: at.y - 70 }, 40, CHINA, 8)
    },
    lays(at, { ring, dust }) {
      ring(at, 44, ["#9ab8ff", WHITE], 10)
      dust(at, { count: 3, speed: 4, size: 14, vy: -1 })
    },
    catches(at, { ring, glow, say, shakeBy }) {
      ring(atTray(at), 76, CHINA, 12)
      glow(atTray(at), 110, "#bcd0ff", 10)
      say("Got it!", overHead(at), { color: CREAM, size: 0.8 })
      shakeBy(4)
    },
    heaves(at, { ring, glow, say, shakeBy }) {
      ring(atTray(at), 110, CHINA, 14)
      glow(atTray(at), 150, "#bcd0ff", 12)
      say("Oof! Got it!", overHead(at), { color: CREAM, size: 0.95 })
      shakeBy(8)
    },
    totters(at, { ring, glow, say }) {
      ring(atTray(at), 130, GOLD, 16)
      glow(atTray(at), 170, "#ffe27a", 16)
      say("Oh no! Oh no!", overHead(at), { color: "#ffe27a", size: 1.1 })
    },
    crashes(at, { burst, crack, ring, shakeBy }) {
      const top = atTray(at)
      crack(top, { way: 0, reach: 150, colors: CHINA, count: 10 })
      ring(top, 170, CHINA, 16)
      burst(top, { count: 26, colors: CHINA, vy: -9, speed: 12, size: 26 })
      shakeBy(18)
    },
    rises(at, { dust, say }) {
      dust(footOf(at), { count: 6, speed: 6, size: 22, vy: -2 })
      say("Saved one!", overHead(at), { color: CREAM, size: 0.85 })
    },
    /** His coat splits, and out come his tails. */
    opens(at, { burst, ring, glow, say }) {
      burst(at, { count: 18, colors: SILK, vy: -5, speed: 9, size: 24 })
      ring(at, 170, SILK, 18)
      glow(at, 190, SILK[0], 16)
      say("Pardon my tails!", overHead(at), { color: CREAM, size: 1 })
    },
    lights(at, { burst, glow, say, shakeBy }) {
      burst(at, { count: 16, colors: FIRE, vy: -9, speed: 7, gravity: -0.05 })
      glow(at, 200, FIRE[0], 20)
      say("Time for dessert!", overHead(at), { color: CREAM, size: 1 })
      shakeBy(8)
    },
    grips(at, { ring }) {
      ring({ x: at.x, y: at.y - 60 }, 70, ["#ff8a5a", CREAM], 16)
    },
    pulls(at, { dust, say }) {
      dust(footOf(at), { count: 7, speed: 9, size: 24, vy: -2 })
      say("Ta-da!", overHead(at), { color: CREAM, size: 0.9 })
    },
  },
  bridegone: {
    wakes(at, { burst, say }) {
      burst(at, { count: 8, colors: TIN, vy: -9, speed: 7, size: 18 })
      say("No! I can explain!", overHim(at), { color: CREAM, size: 1.05 })
    },
    bolts(at, { dust }) {
      dust(footOf(at), { count: 4, speed: 5, size: 20, vy: -1 })
    },
    snaps({ x, y }, { ring, burst }) {
      ring({ x, y: y + 14 }, 54, ["#fffbe0", "#ffb02e"], 10)
      burst({ x, y: y + 60 }, { count: 5, colors: TIN, vy: -7, speed: 6 })
    },
    dives(at, { dust, burst }) {
      dust(at, { count: 8, speed: 7, size: 26, vy: -4 })
      burst(at, { count: 7, colors: SOOT, vy: -8, speed: 7, size: 24 })
    },
    pops(at, { burst, ring, shakeBy }) {
      burst(at, { count: 18, colors: SOOT, vy: -12, speed: 11, size: 32 })
      ring(at, 120, ["#ff7a3a", "#ffe0a0"], 12)
      shakeBy(8)
    },
    hugs(at, { say }) {
      say("Mine!", overHim(at), { color: CREAM, size: 0.85 })
    },
    cracks(at, { say, burst, shakeBy }) {
      burst(at, { count: 14, colors: TIN, vy: -9, speed: 11, size: 24 })
      say("Did her aunts send you?", overHim(at), { color: CREAM })
      shakeBy(8)
    },
    cornered(at, { say, burst, shakeBy }) {
      burst(at, { count: 14, colors: TIN, vy: -9, speed: 11, size: 24 })
      say("There is no more roof!", overHim(at), { color: CREAM })
      shakeBy(10)
    },
    tripped(at, tools) {
      fallsFlat(at, tools)
      tools.say("clang!", overHim(at), { color: "#ffcf6a", size: 1.1 })
    },
    slips(at, { say, burst }) {
      burst(at, { count: 7, colors: TIN, vy: -4, speed: 6, size: 18 })
      say("Oh no. Oh no.", overHim(at), { color: CREAM, size: 0.8 })
    },
    hops(at, { dust }) {
      dust(at, { count: 6, speed: 6, size: 24, vy: -2 })
    },
    reels(at, { ring, burst, say }) {
      ring(at, 90, ["#d9ff7a", WHITE], 10)
      burst(at, { count: 7, colors: SHOT_COLORS.boot, speed: 8, size: 18 })
      say("Oof. Left foot.", overHim(at), { color: CREAM, size: 0.8 })
    },
    dropped(at, tools) {
      fallsFlat(at, tools)
      tools.say("My good trousers!", overHim(at), { color: CREAM, size: 0.9 })
    },
    booted(at, { ring, burst, glow, say, shakeBy }) {
      ring(at, 110, ["#d9ff7a", WHITE], 12)
      glow(at, 150, "#d9ff7a", 12)
      burst(at, { count: 8, colors: SHOT_COLORS.slipper, speed: 9, size: 20 })
      say("My good slipper!", overHim(at), { color: CREAM, size: 0.85 })
      shakeBy(9)
    },
    smoked(at, tools) {
      fallsFlat(at, tools)
      tools.burst(at, { count: 16, colors: SOOT, vy: -9, speed: 9, size: 34 })
      tools.say("Occupied!", overHim(at), { color: CREAM, size: 0.95 })
    },
    tied(at, tools) {
      fallsFlat(at, tools)
      tools.glow(at, 220, "#ffb02e", 16)
      tools.say("So this is the knot.", overHim(at), { color: CREAM })
    },
  },
  hundredwight: {
    thrown(at, { dust, burst, shakeBy }) {
      dust(at, { count: 10, speed: 9, size: 30, vy: -3 })
      burst(at, { count: 6, colors: GOLD, vy: -9, speed: 6, size: 18 })
      shakeBy(9)
    },
    hops(at, { dust }) {
      dust(at, { count: 5, speed: 5, size: 22, vy: -1 })
    },
    reels(at, { dust, say }) {
      dust(at, { count: 6, speed: 6, size: 22, vy: -1 })
      say("whoa", { x: at.x, y: at.y - 250 }, { color: MOON[0], size: 0.9 })
    },
    hugs(at, { ring, glow, say }) {
      const heart = { x: at.x, y: at.y - 90 }
      glow(heart, 210, MOON[0], 20)
      ring(heart, 130, MOON, 18)
      say("there, there", { x: at.x, y: at.y - 250 }, { color: MOON[0] })
    },
    jumps(at, { dust, shakeBy }) {
      dust(at, { count: 9, speed: 8, size: 30, vy: -2 })
      shakeBy(6)
    },
    flings(at, { ring, burst }) {
      ring(at, 90, [WHITE, ...GOLD], 12)
      burst(at, { count: 7, colors: GOLD, vy: -10, speed: 5, size: 18 })
    },
    met(at, { ring, burst, glow, crack, say, shakeBy }) {
      ring(at, 190, MOON, 18)
      glow(at, 260, MOON[0], 16)
      crack(at, { way: 0, reach: 130, colors: MOON, count: 9 })
      burst(at, { count: 16, colors: MOON, speed: 13, size: 24, life: 40 })
      say("oof!", { x: at.x, y: at.y - 286 }, { color: MOON[0], size: 1.1 })
      shakeBy(16)
    },
    lands(at, { dust, shakeBy }) {
      dust(at, { count: 14, speed: 12, size: 34, vy: -1 })
      shakeBy(15)
    },
    stands(at, { dust, shakeBy }) {
      dust(at, { count: 9, speed: 9, size: 28, vy: -1 })
      shakeBy(9)
    },
    over(at, { burst, dust, shakeBy }) {
      dust(at, { count: 16, speed: 13, size: 36, vy: -2 })
      burst(at, { count: 12, colors: IRON, vy: -8, speed: 9, size: 24 })
      shakeBy(20)
    },
    bowls(at, { dust, shakeBy }) {
      dust(at, { count: 8, speed: 8, size: 26, vy: -1 })
      shakeBy(5)
    },
    trips(at, { ring, crack, burst, say, shakeBy }) {
      ring(at, 150, MOON, 16)
      crack(at, { way: 0, reach: 110, colors: GOLD, count: 8 })
      burst(at, { count: 12, colors: GOLD, vy: -8, speed: 10, size: 22 })
      say("oof!", { x: at.x, y: at.y - 286 }, { color: MOON[0], size: 1.1 })
      shakeBy(13)
    },
    bonked(at, { ring, burst, say, shakeBy }) {
      ring(at, 130, MOON, 16)
      burst(at, { count: 10, colors: IRON, vy: -7, speed: 9, size: 22 })
      say("Plumb!", { x: at.x, y: at.y - 140 }, { color: MOON[0], size: 1 })
      shakeBy(15)
    },
    thuds(at, { dust, shakeBy }) {
      dust(at, { count: 14, speed: 12, size: 34, vy: -1 })
      shakeBy(14)
    },
    catches(at, { crack, glow }) {
      glow(at, 80, MOON[0], 10)
      crack(at, { way: 0, reach: 50, colors: GOLD, count: 5 })
    },
    slips(at, { burst, say }) {
      burst(at, { count: 5, colors: GOLD, speed: 6, size: 16 })
      say("oh", { x: at.x, y: at.y - 220 }, { color: "#e8ecff", size: 0.8 })
    },
  },
  inglecrook: {
    slammed(at, { ring, crack, burst, glow, say, shakeBy }) {
      glow(at, 130, FIRE[0], 12)
      ring(at, 90, GOLD, 12)
      crack(at, { way: 0, reach: 70, colors: GOLD, count: 6 })
      burst(at, { count: 9, colors: FIRE, vy: -5, speed: 8, size: 16 })
      say("mmf!", { x: at.x, y: at.y - 84 }, { color: "#a8f5b4", size: 0.85 })
      shakeBy(10)
    },
    choked(at, { ring, burst, say }) {
      ring(at, 70, STONY, 12)
      burst(at, { count: 8, colors: ASH, vy: -6, speed: 5, size: 20 })
      say("hrk!", { x: at.x, y: at.y - 84 }, { color: "#a8f5b4", size: 0.85 })
    },
  },
  hushpuppet: {
    shh(at, { ring, say }) {
      ring({ x: at.x, y: at.y + 50 }, 90, SHUSH, 12)
      say("SHH!", { x: at.x, y: at.y - 34 }, { color: "#fff0cc", size: 0.95 })
    },
  },
  huffkin: {
    // The rope, along the whole floor under the hero.
    slaps(at, { dust, shakeBy }) {
      for (const aside of [-420, -140, 140, 420]) {
        dust(
          { x: at.x + aside, y: at.y },
          { count: 3, speed: 5, size: 22, vy: -2 },
        )
      }
      shakeBy(3)
    },
    // Over the head of whoever still skips there.
    tangled(at, { say }) {
      say("Oh dear.", { x: at.x, y: at.y - 330 }, { color: "#e8b0f0" })
    },
    pings(at, { ring, burst }) {
      ring(at, 26, SHOT_COLORS.quaver, 8)
      burst(at, { count: 2, colors: SHOT_COLORS.quaver, vy: -5, size: 12 })
    },
    // What little breath he had got back goes out of him again.
    gasps(at, { dust }) {
      dust(at, { count: 5, speed: 4, size: 24, vy: -5 })
    },
  },
  treble: {
    gasps(at, { dust }) {
      dust(at, { count: 4, speed: 3, size: 18, vy: -6 })
    },
  },
  leaflet: {
    kindled(at, { ring, burst, glow, say }) {
      ring(at, 70, FIRE, 12)
      glow(at, 150, FIRE[0], 14)
      const sparks = { colors: FIRE, gravity: -0.05, life: 34 }
      burst(at, { count: 10, vy: -5, speed: 5, size: 14, ...sparks })
      say("hot!", { x: at.x, y: at.y - 50 }, { color: FIRE[0], size: 0.7 })
    },
    burnt(at, { burst, glow }) {
      glow(at, 110, FIRE[0], 16)
      const ash = { colors: ASH, inFront: 4, gravity: -0.04, life: 60 }
      burst(at, { count: 18, vy: -3, speed: 3, size: 16, spread: 18, ...ash })
    },
  },
  sockdolager: {
    bursts(at, { ring, burst, glow, say, shakeBy }) {
      ring(at, 130, AIRY, 14)
      glow(at, 150, AIRY[0], 12)
      burst(at, { count: 12, colors: AIRY, speed: 10, size: 20, life: 34 })
      say("pfffft!", { x: at.x, y: at.y - 60 }, { color: AIRY[0], size: 0.9 })
      shakeBy(8)
    },
  },
  lonesole: {
    treads(at, { ring, dust, burst, shakeBy }) {
      ring(at, 120, GOLD, 16)
      dust(at, { count: 12, speed: 11, size: 32, vy: -1 })
      burst(at, { count: 7, colors: GOLD, vy: -7, speed: 7, size: 20 })
      shakeBy(13)
    },
  },
  skylurk: {
    blinks(at, { ring, burst, say }) {
      const eye = { x: at.x, y: at.y - 62 }
      ring(eye, 120, ["#bfe8ff", WHITE], 14)
      burst(eye, { count: 8, colors: HAIR, vy: -3, speed: 7, size: 18 })
      say("ow!", { x: at.x, y: at.y - 120 }, { color: "#bfe8ff", size: 0.8 })
    },
  },
  notarantula: {
    "looks up"(at, { say, burst }) {
      burst(at, { count: 6, colors: PAPER, vy: -7, speed: 6, size: 22 })
      say("A client! At last!", overHer(at), { color: CREAM, size: 1.05 })
    },
    // What she reads, and nobody else is named in it.
    "reads bath": (at, { say }) => say("one bath for you!", overHer(at), READS),
    "reads carpet": (at, { say }) =>
      say("the good carpet for you!", overHer(at), READS),
    "reads silver": (at, { say }) =>
      say("the silver for you!", overHer(at), READS),
    "reads cat": (at, { say }) => say("the cat for you!", overHer(at), READS),
    "reads tea": (at, { say }) => say("you get my tea?!", overHer(at), READS),
    "reads mine": (at, { say }) => say("for me?!", overHer(at), GLAD),
    turns(at, { ring, glow, burst, shakeBy }) {
      ring(at, 120, ["#ffd25a", WHITE], 12)
      glow(at, 170, "#ffd25a", 12)
      burst(at, { count: 9, colors: PAPER, vy: -5, speed: 8, size: 22 })
      shakeBy(6)
    },
    // A page that was hers, and now is the hero's: that is seldom clever.
    takes(at, { ring, burst, shakeBy }) {
      ring(at, 110, WAXY, 12)
      burst(at, { count: 7, colors: PAPER, vy: -5, speed: 7, size: 20 })
      shakeBy(5)
    },
    dry({ x, y }, { burst, say }) {
      burst({ x, y: y + 66 }, { count: 4, colors: WAXY, speed: 5, size: 12 })
      say("the wax is dry!", { x, y: y - 140 }, { color: CREAM, size: 0.7 })
    },
    returned(at, { ring, crack, dust, shakeBy }) {
      ring(at, 110, ["#d9ff7a", WHITE], 12)
      crack(at, { way: 0, reach: 110, colors: ["#d9ff7a", WHITE], count: 7 })
      dust({ x: at.x, y: at.y + 56 }, { count: 7, speed: 8, size: 26, vy: -2 })
      shakeBy(8)
    },
    bumped(at, { say, burst, shakeBy }) {
      burst(at, { count: 10, colors: WAXY, vy: -8, speed: 8, size: 20 })
      say("Return to sender?!", overHer(at), { color: CREAM, size: 0.85 })
      shakeBy(10)
    },
    "gets bath"(at, tools) {
      isGiven(at, tools)
      tools.say("A bath! It nearly fits!", overHer(at), GLAD)
    },
    "gets carpet"(at, tools) {
      isGiven(at, tools)
      tools.say("So warm! For ME?", overHer(at), GLAD)
    },
    "gets silver"(at, tools) {
      isGiven(at, tools)
      tools.say("Spoons! I have eight hands!", overHer(at), GLAD)
    },
    "gets cat"(at, tools) {
      isGiven(at, tools)
      tools.say("it sat on ME!", overHer(at), GLAD)
    },
    lands(at, { dust, burst, ring, shakeBy }) {
      dust(at, { count: 14, speed: 12, size: 34, vy: -2 })
      burst(at, { count: 14, colors: WATER, vy: -12, speed: 9, size: 22 })
      ring(at, 170, WATER, 14)
      shakeBy(14)
    },
    pounces(at, { dust }) {
      dust(at, { count: 6, speed: 7, size: 22, vy: -1 })
    },
    sips(at, { say }) {
      say("ahh! now then!", overHer(at), READS)
    },
    serves(at, { glow, ring }) {
      glow(at, 150, "#ffd25a", 14)
      ring(at, 90, GOLD, 12)
    },
    sighs(at, { say }) {
      say("back to you!", overHer(at), { color: CREAM, size: 0.8 })
    },
    "can't hear"(at, { say }) {
      say("closer! I hear nothing!", overHer(at), { color: CREAM })
    },
    cracks(at, { say, burst, shakeBy }) {
      burst(at, { count: 16, colors: WAXY, vy: -9, speed: 11, size: 24 })
      say("There is a codicil!", overHer(at), { color: CREAM, size: 1.05 })
      shakeBy(9)
    },
  },
  stenotaph: {
    "looks up"(at, { ring, say, shakeBy }) {
      ring({ x: at.x, y: at.y + 120 }, 210, INKED, 18)
      say("Shh! It is listening!", { x: at.x, y: at.y - LIFTED }, SAYS)
      shakeBy(4)
    },
    // The other half of the book. Then he hears himself. Then he has lost his place.
    "page 1"(at, { say }) {
      say("Next page!", { x: at.x, y: at.y - LIFTED }, SAYS)
    },
    "page 2"(at, { say }) {
      say("Do I sound like that?", { x: at.x, y: at.y - LIFTED }, SAYS)
    },
    "page 3"(at, { say }) {
      say("From the beginning!", { x: at.x, y: at.y - LIFTED }, SAYS)
    },
    jumps(at, { dust, shakeBy }) {
      dust(at, { count: 9, speed: 8, size: 30, vy: -2 })
      shakeBy(5)
    },
    stamps(at, { dust, burst, shakeBy }) {
      dust(at, { count: 16, speed: 13, size: 36, vy: -1 })
      burst(at, { count: 8, colors: STONY, vy: -8, speed: 8, size: 22 })
      shakeBy(15)
    },
    inks(at, { burst, ring }) {
      ring(at, 70, INKED, 10)
      burst(at, { count: 9, colors: INKED, vy: -7, speed: 7, size: 20 })
    },
    crosses(at, { burst, shakeBy }) {
      burst(at, { count: 12, colors: INKED, speed: 11, size: 20, life: 26 })
      shakeBy(8)
    },
    rules(_, { shakeBy }) {
      shakeBy(7)
    },
    bellows(at, { dust, shakeBy }) {
      dust(at, { count: 9, speed: 9, size: 30, vy: -2 })
      shakeBy(7)
    },
    quilt(at, { ring }) {
      ring(at, 150, INKED, 14)
    },
    clapper(at, { ring, shakeBy }) {
      ring(at, 120, INKED, 14)
      shakeBy(5)
    },
    caught(at, { ring, burst, say, shakeBy }) {
      ring({ x: at.x, y: at.y + 120 }, 170, INKED, 16)
      burst(at, { count: 10, colors: STONY, speed: 9, size: 20, life: 30 })
      say("I wrote that?", { x: at.x, y: at.y - LIFTED }, SAYS)
      shakeBy(10)
    },
    "mid word"(at, { ring, burst, glow, say, shakeBy }) {
      glow({ x: at.x, y: at.y + 120 }, 250, "#ffe27a", 14)
      ring({ x: at.x, y: at.y + 120 }, 220, [WHITE, ...INKED], 18)
      burst(at, { count: 16, colors: STONY, speed: 12, size: 24, life: 36 })
      say("Not now!", { x: at.x, y: at.y - LIFTED }, { ...SAYS, size: 1 })
      shakeBy(15)
    },
    "own word"(at, { ring, burst, glow, say, shakeBy }) {
      glow({ x: at.x, y: at.y + 120 }, 320, "#ffe27a", 18)
      ring({ x: at.x, y: at.y + 120 }, 260, [WHITE, ...GOLD], 20)
      burst(at, { count: 22, colors: STONY, speed: 14, size: 28, life: 44 })
      say("That was me!", { x: at.x, y: at.y - LIFTED }, { ...SAYS, size: 1.1 })
      shakeBy(20)
    },
    // A second word of the same sentence pushes him right over.
    leans(at, { ring, burst, glow, say, shakeBy }) {
      glow({ x: at.x, y: at.y + 120 }, 280, "#ffe27a", 16)
      ring({ x: at.x, y: at.y + 120 }, 230, [WHITE, ...GOLD], 18)
      burst(at, { count: 14, colors: STONY, speed: 11, size: 24, life: 36 })
      say("Whoa!", { x: at.x, y: at.y - LIFTED }, { ...SAYS, size: 1 })
      shakeBy(13)
    },
    // The sheets fly up, and nothing on them comes back.
    "loses his page"(at, { burst }) {
      const sheet = { colors: PAPER, vy: -9, speed: 9, size: 34, life: 60 }
      burst({ x: at.x, y: at.y - 40 }, { count: 9, ...sheet })
    },
    stands(at, { dust, say }) {
      dust(at, { count: 8, speed: 8, size: 26, vy: -1 })
      say("noted", { x: at.x, y: at.y - 350 }, { ...SAYS, size: 0.7 })
    },
  },
  lumbago: {
    dark(at, { ring, burst, say, shakeBy }) {
      ring(at, 170, SHUSH, 16)
      burst(at, { count: 8, colors: GOLD, vy: -7, speed: 6, size: 16 })
      say(
        "my back!",
        { x: at.x, y: at.y - 96 },
        { color: "#ffe08a", size: 0.8 },
      )
      shakeBy(11)
    },
  },
  tollcrab: {
    guest(at, { ring, glow, say }) {
      // It is about to be thrown.
      preloadGlass(thrownBell.glasses, "next")
      glow({ x: at.x, y: at.y + 110 }, 260, "#ffd45a", 24)
      ring({ x: at.x, y: at.y + 110 }, 190, GOLD, 22)
      say("Tonight YOU go in the bell!", { x: at.x, y: at.y - 40 }, REMEMBERS)
    },
    echo(at, { ring, say }) {
      ring({ x: at.x, y: at.y + 110 }, 190, GOLD, 22)
      say("Meet my echo!", { x: at.x, y: at.y - 40 }, REMEMBERS)
    },
  },
  nobody: {
    wakes(at, { ring }) {
      ring({ x: at.x, y: at.y + 60 }, 150, DUSK, 18)
    },
    caught(at, { ring, say, shakeBy }) {
      ring({ x: at.x, y: at.y + 60 }, 170, LAMPLIGHT, 16)
      say("Look away!", { x: at.x, y: at.y - LIFTED }, SAYS)
      shakeBy(6)
    },
    "in his face"(at, { ring, burst, glow, say, shakeBy }) {
      const face = { x: at.x, y: at.y + 60 }
      glow(face, 300, LAMPLIGHT[0], 16)
      ring(face, 220, [WHITE, ...LAMPLIGHT], 18)
      burst(face, { count: 16, colors: LAMPLIGHT, speed: 12, size: 22 })
      say("Who did that?", { x: at.x, y: at.y - LIFTED }, SAYS)
      shakeBy(14)
    },
    takes(at, { ring, burst }) {
      ring(at, 90, LAMPLIGHT, 12)
      burst(at, { count: 5, colors: LAMPLIGHT, speed: 5, size: 14 })
    },
    "page 1"(at, { say }) {
      say("Give me that!", { x: at.x, y: at.y - LIFTED }, SAYS)
    },
    swallows(at, { ring, burst, glow, say, shakeBy }) {
      glow(at, 380, LAMPLIGHT[0], 26)
      ring(at, 240, LAMPLIGHT, 20)
      burst(at, { count: 14, colors: LAMPLIGHT, speed: 9, size: 20, life: 40 })
      say("gulp", { x: at.x, y: at.y - 260 }, { ...SAYS, size: 1.1 })
      shakeBy(10)
    },
    slaps(at, { dust, shakeBy }) {
      dust(at, { count: 12, speed: 11, size: 30, vy: -1 })
      shakeBy(11)
    },
    claps(at, { ring, dust, shakeBy }) {
      ring(at, 150, LAMPLIGHT, 14)
      dust(at, { count: 14, speed: 12, size: 32, vy: -2 })
      shakeBy(14)
    },
  },
  sloshpot: {
    snores(at, { say }) {
      say("z z", at, { color: "#cfe0ff", size: 0.75 })
    },
    wakes(at, { ring, burst }) {
      ring(at, 70, INK_COLORS, 12)
      burst(at, { count: 6, colors: INK_COLORS, vy: -6, speed: 4, size: 14 })
    },
  },
  rubric: {
    rubs(at, { burst, dust }) {
      const from = { x: at.x, y: at.y - 6 }
      burst(from, { count: 3, colors: CRUMBS, vy: -5, speed: 4, size: 14 })
      dust(from, { count: 2, speed: 3, size: 18 })
    },
    hops: (at, { dust }) => dust(at, { count: 4, speed: 5, size: 18 }),
    aghast(at, { say }) {
      say("oh.", { x: at.x, y: at.y - 104 }, { color: CRUMBS[1], size: 0.85 })
    },
    flops(at, { burst, dust, ring, shakeBy }) {
      ring(at, 70, CRUMBS, 10)
      burst(at, { count: 7, colors: CRUMBS, vy: -7, speed: 6, size: 17 })
      dust(at, { count: 7, speed: 7, size: 24 })
      shakeBy(5)
    },
  },
  rodomontade: {
    startled(at, { ring, say }) {
      ring(at, 60, GOLD, 10)
      say("eek!", { x: at.x, y: at.y - 24 }, { color: "#bff4ff", size: 0.8 })
    },
    strikes(at, { ring, burst, glow, crack, shakeBy }) {
      glow(at, 300, "#fff0b0", 12)
      ring(at, 120, BOLT, 12)
      crack(at, { way: Math.PI / 2, reach: 110, colors: BOLT, count: 7 })
      burst(at, { count: 9, colors: BOLT, speed: 11, size: 20, life: 26 })
      shakeBy(14)
    },
    struck(at, { ring, burst, after }) {
      ring(at, 90, BOLT, 16)
      for (let i = 0; i < 4; i += 1) {
        const from = { x: at.x, y: at.y + 60 }
        const smoke = { colors: SOOT, inFront: 1, gravity: -0.05, life: 54 }
        after(8 + i * 14, () =>
          burst(from, { count: 3, vy: -2.4, speed: 1, size: 26, ...smoke }),
        )
      }
    },
  },
  slipsmith: {
    skids(at, { burst, dust }) {
      burst(at, { count: 9, colors: OIL, vy: -6, speed: 6, size: 16 })
      dust(at, { count: 6, speed: 7, size: 24 })
    },
  },
  tapewyrm: {
    hooks(at, { ring, crack, dust, shakeBy }) {
      ring(at, 60, GOLD, 10)
      crack(at, { way: 0, reach: 50, colors: GOLD, count: 6 })
      dust(at, { count: 5, speed: 5, size: 20, vy: -1 })
      shakeBy(5)
    },
    snaps(at, { crack, burst, say }) {
      crack(at, { way: 0, reach: 90, colors: GOLD, count: 7 })
      burst(at, { count: 9, colors: TAPE, speed: 10, size: 22, life: 34 })
      say("snap!", { x: at.x, y: at.y - 70 }, { color: TAPE[0], size: 0.8 })
    },
  },
  yolkel: {
    lands(at, { ring, dust, burst, shakeBy }) {
      ring(at, 70, GOLD, 10)
      dust(at, { count: 7, speed: 7, size: 24, vy: -1 })
      const bits = { colors: ["#f2d2a4", "#fffbe4"], life: 30 }
      burst(at, { count: 6, vy: -7, speed: 5, size: 13, ...bits })
      shakeBy(5)
    },
  },
}

export const anticShows = {
  antic({ foe, what, x, y }, tools, run) {
    // Whoever a lord remembers comes first: nobody shouts in between.
    const heard = isRecalling(run) ? { ...tools, say: () => {} } : tools
    antics[foe]?.[what]?.({ x, y }, heard)
  },
} satisfies Partial<Shows>
