import type { FoeName } from "@/src/sim/foes"
import { isRecalling } from "../../revenge/recalls"
import { GOLD, INK_COLORS, WHITE } from "../look"
import { SHOT_COLORS } from "../shotColors"
import { OIL } from "../partings"
import type { Shows } from "../show"
import { type Antics, FIRE, SOOT } from "./antic"
import { bridegone } from "./bridegone"
import { butlerfly } from "./butlerfly"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { insomniarch } from "./insomniarch"
import { nobody } from "./nobody"
import { notarantula } from "./notarantula"
import { stenotaph } from "./stenotaph"
import { tollcrab } from "./tollcrab"

const CHICK = SHOT_COLORS.chick

const ECHO = SHOT_COLORS.hoot
const HAIR = SHOT_COLORS.seed.slice(0, 2)
const STONY = ["#a9c6bd", "#e6fff0", "#7f96ff"]
const ASH = ["#4a3440", "#8a6a70", "#ffb04a"]
const CRUMBS = ["#ffb288", "#fff2c8", "#e88a78"]
const TAPE = ["#ffe04a", "#fff3b8"]

const BOLT = ["#fff6c8", "#ffd45a", "#bff4ff"]
const FLUFF = ["#cdb6f0", "#f0e4ff", "#9a7ad0"]
const SILKS = ["#ff9a6a", "#f6dca0", "#4ad0e0"]
const AIRY = ["#dff6ff", "#fff3d8", "#ffb27a"]

/** What foes do beside their moods. Lords have much to say, so each has a file of its own. */
const antics: Readonly<Partial<Record<FoeName, Antics>>> = {
  bridegone,
  butlerfly,
  huffkin,
  hundredwight,
  insomniarch,
  nobody,
  notarantula,
  stenotaph,
  tollcrab,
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
  dustpanic: {
    // As with a gong, and all that it ever swept up is out.
    downed(at, { ring, burst, crack, glow, shakeBy }) {
      glow(at, 190, "#d9ff7a", 14)
      ring(at, 150, ["#d9ff7a", WHITE], 15)
      crack(at, { way: 0, reach: 110, colors: GOLD, count: 7 })
      burst(at, { count: 12, colors: FLUFF, speed: 9, size: 24, life: 40 })
      shakeBy(11)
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
  highstrung: {
    // Its bows fly, and a gust of its own wind.
    downed(at, { ring, burst, crack, glow, shakeBy }) {
      glow(at, 190, "#9af4ff", 14)
      ring(at, 150, ["#9af4ff", WHITE], 15)
      crack(at, { way: 0, reach: 120, colors: AIRY, count: 7 })
      burst(at, { count: 12, colors: SILKS, speed: 11, size: 20, life: 40 })
      shakeBy(11)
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
    treads(at, { dust, burst, shakeBy }) {
      dust(at, { count: 12, speed: 11, size: 32, vy: -1 })
      burst(at, { count: 7, colors: GOLD, vy: -7, speed: 7, size: 20 })
      shakeBy(13)
    },
  },
  skylurk: {
    blinks(at, { ring, burst, say }) {
      const eye = { x: at.x, y: at.y - 123 }
      ring(eye, 120, ["#bfe8ff", WHITE], 14)
      burst(eye, { count: 8, colors: HAIR, vy: -3, speed: 7, size: 18 })
      say("ow!", { x: at.x, y: at.y - 236 }, { color: "#bfe8ff", size: 0.8 })
    },
  },
  lumbago: {
    dark(at, { after, burst, say, shakeBy }) {
      burst(at, { count: 8, colors: GOLD, vy: -7, speed: 6, size: 16 })
      after(8, () =>
        say(
          "my back!",
          { x: at.x, y: at.y - 170 },
          { color: "#ffe08a", size: 0.8 },
        ),
      )
      shakeBy(11)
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
      say("oh.", { x: at.x, y: at.y - 124 }, { color: CRUMBS[1], size: 0.85 })
    },
    flops(at, { burst, dust, ring, shakeBy }) {
      ring(at, 70, CRUMBS, 10)
      burst(at, { count: 7, colors: CRUMBS, vy: -7, speed: 6, size: 17 })
      dust(at, { count: 7, speed: 7, size: 24 })
      shakeBy(5)
    },
  },
  rodomontade: {
    startled: (at, { burst }) =>
      burst(at, { count: 4, colors: GOLD, vy: -4, speed: 5, size: 14 }),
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
    lands: (at, { dust }) => dust(at, { count: 3, speed: 4, size: 15 }),
  },
}

export const anticShows = {
  antic({ foe, what, x, y }, tools, run) {
    // Whoever a lord remembers comes first: nobody shouts in between.
    const heard = isRecalling(run) ? { ...tools, say: () => {} } : tools
    antics[foe]?.[what]?.({ x, y }, heard)
  },
} satisfies Partial<Shows>
