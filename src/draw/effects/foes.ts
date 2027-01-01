import type { Bonk } from "@/src/sim/foes/tollcrabMind"
import { mustBeSeen } from "../sparks/place"
import {
  DOWN,
  GOLD,
  INK_COLORS,
  MOST_SHAKE,
  SOUP,
  STONE,
  WHITE,
  wayTo,
} from "./look"
import { SHOT_COLORS } from "./shotColors"
import type { Shows } from "./show"

const QUARREL = ["#ffcf4a", "#b45cc0", "#b9d8ec"]
const OIL = ["#5ae0ff", "#c08aff", "#8affc0", "#ffb0f0"]
const PLANKS = ["#e09a50", "#c8803e", "#ffd9a0"]
const MINT = ["#aef8ea", "#5ad8d0", "#ffe08a"]

/** What is said when the Tollcrab comes to grief by its own doing. */
const SAYS: Readonly<Record<Bonk, string>> = {
  bell: "clonk!",
  clapper: "BONG!",
  house: "home again!",
  outside: "eyes shut!",
  robbed: "hey!",
  shard: "whoops!",
  wall: "stuck!",
}

/** What foes do, and what becomes of what they throw. */
export const foes = {
  ring(event, { ring, glow, say, shakeBy }) {
    const { x, y } = event
    for (const [i, reach] of [120, 260, 420].entries()) {
      ring(event, reach, GOLD, 18 + i * 7)
    }
    glow(event, 240, "#ffd45a")
    say("ding!", { x, y: y - 80 }, { color: "#ffe08a" })
    shakeBy(4)
  },
  wardBroke(event, { burst, ring, glow, shakeBy }) {
    ring(event, 110, MINT)
    glow(event, 170, "#5ad8d0")
    burst(event, {
      count: 14,
      colors: MINT,
      speed: 12,
      size: 32,
      headStart: 2,
    })
    shakeBy(7)
  },
  verdict(event, { burst, dust, say, shakeBy }, run) {
    const { x, y } = event
    dust(event, { count: 12, speed: 9, size: 32 })
    burst(event, { count: 9, colors: PLANKS, vy: -12, speed: 8, size: 26 })
    say(
      "guilty!",
      { x, y: y - 150 },
      { color: "#ffe08a", busy: mustBeSeen(run) },
    )
    shakeBy(12)
  },
  bonk(event, { burst, ring, dust, shakeBy }) {
    ring(event, 110, STONE)
    dust(event, { count: 8, speed: 8, size: 28 })
    burst(event, { count: 7, colors: STONE, vy: -4, speed: 9, size: 24 })
    shakeBy(12)
  },
  oiled(event, { burst, ring, glow }) {
    ring(event, 120, OIL)
    glow(event, 150, "#c08aff")
    burst(event, { count: 12, colors: OIL, vy: -4, speed: 8, size: 20 })
  },
  slip(event, { burst, dust, say, shakeBy }, run) {
    const { x, y } = event
    burst(event, { count: 10, colors: OIL, vy: -7, speed: 9, size: 20 })
    dust(event, { count: 6, speed: 6 })
    say(
      "whoops!",
      { x, y: y - 130 },
      { color: "#aef8ea", busy: mustBeSeen(run) },
    )
    shakeBy(6)
  },
  peep(event, { ring, glow }) {
    // The wider awake it is, the more there is to see of it.
    ring(event, 40 + event.value * 14, [WHITE, "#bfe8ff"])
    glow(event, 60 + event.value * 22, "#bfe8ff")
  },
  moth(event, { burst, say, shakeBy }) {
    const { x, y } = event
    burst(event, {
      count: 14,
      colors: ["#f5ecd2", "#c9b98d"],
      speed: 6,
      size: 20,
      gravity: -0.03,
    })
    say("flutter!", { x, y: y - 100 }, { color: "#f5ecd2" })
    shakeBy(6)
  },
  quarrel(event, { burst, ring, shakeBy }) {
    ring(event, 210, ["#ffe08a", "#e0a0ff", WHITE])
    burst(event, { count: 14, colors: QUARREL, vy: -6, speed: 9, size: 26 })
    shakeBy(9)
  },
  wary({ x, y }, { say }) {
    say("not again!", { x, y: y - 40 }, { color: "#fff8e4" })
  },
  fedUp({ x, y }, { say, ring, dust, shakeBy }) {
    ring({ x, y }, 130, ["#8fd0ff", WHITE])
    dust({ x, y }, { count: 8, speed: 9, size: 24 })
    say("enough!", { x, y: y - 90 }, { color: "#bfe4ff" })
    shakeBy(6)
  },
  // In so many words it is said in `foes/steam.ts`, and for as long as it holds.
  stubborn({ x, y }, { dust, shakeBy }) {
    dust({ x, y }, { count: 8, speed: 9, size: 24 })
    shakeBy(5)
  },
  guardBroke({ x, y }, { burst, ring, say, shakeBy }) {
    ring({ x, y: y + 30 }, 150, ["#ffe08a", WHITE])
    burst({ x, y }, { count: 12, colors: QUARREL, vy: -7, speed: 9, size: 22 })
    say("open!", { x, y: y - 165 }, { color: "#ffe08a", size: 1.2 })
    shakeBy(7)
  },
  winded({ x, y }, { say, dust }) {
    dust({ x, y: y + 20 }, { count: 9, speed: 5, size: 26 })
    say("phew!", { x, y: y - 60 }, { color: "#bfe4ff", size: 1.1 })
  },
  shakenOff({ x, y }, { say, dust }) {
    dust({ x, y }, { count: 7, speed: 8, size: 22 })
    say("off!", { x, y: y - 60 }, { color: "#bfe4ff", size: 0.8 })
  },
  flat(event, { burst, ring, say, shakeBy }) {
    const { x, y } = event
    ring(event, 170, ["#ffe08a", WHITE])
    burst(event, { count: 10, colors: QUARREL, vy: -6, speed: 8, size: 22 })
    // Above "back!", which may have led to it.
    say("flat!", { x, y: y - 130 }, { color: "#ffe08a" })
    shakeBy(8)
  },
  pump(event, { ring, glow, shakeBy }) {
    ring(event, 150, SHOT_COLORS.groan)
    glow(event, 200, "#5ad8d0")
    shakeBy(6)
  },
  honk(event, { ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    ring(event, 66, GOLD)
    glow(event, 130, "#ffd45a")
    // Over her cap: her face has to be seen.
    say("honk!", { x, y: y - 190 }, { color: "#ffe08a", busy: mustBeSeen(run) })
    shakeBy(6)
  },
  seam(event, { burst, ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    ring(event, 300, DOWN, 26)
    glow(event, 420, "#fff0d0", 22)
    // It comes down slowly, all over the room.
    burst(event, {
      count: 30,
      colors: DOWN,
      vy: -3,
      speed: 15,
      size: 38,
      gravity: 0.05,
      spread: 60,
      life: 90,
      inFront: 8,
    })
    say(
      "rrrip!",
      { x, y: y - 190 },
      { color: WHITE, size: 0.8, busy: mustBeSeen(run) },
    )
    shakeBy(24)
  },
  floored(event, { burst, ring, glow, say, shakeBy }, run) {
    const { x, y, how } = event
    ring(event, 220, DOWN, 20)
    glow(event, 260, "#fff0d0", 14)
    burst(event, {
      count: 18,
      colors: DOWN,
      vy: -4,
      speed: 13,
      size: 32,
      gravity: 0.08,
      life: 60,
    })
    const word = { tangled: "flump!", stuffed: "gulp!", unstrung: "twang!" }
    const said = how === "snapped" || how === "batted" ? "" : word[how]
    if (said) {
      const busy = mustBeSeen(run)
      say(said, { x, y: y - 170 }, { color: WHITE, busy })
    }
    shakeBy(16)
  },
  hiccup(event, { say }) {
    const { x, y } = event
    say("hic!", { x, y: y - 160 }, { color: WHITE })
  },
  thud(event, { burst, ring, dust, shakeBy }) {
    ring(event, 190, GOLD, 20)
    dust(event, { count: 16, speed: 15, size: 40, vy: -1.4 })
    burst(event, {
      count: 14,
      colors: [...STONE, ...GOLD],
      vy: -9,
      speed: 13,
      size: 32,
    })
    shakeBy(26)
  },
  crack(event, { burst, ring, glow, shakeBy }) {
    // A piece of its house comes off.
    ring(event, 330, GOLD, 26)
    glow(event, 300, "#ffd45a", 22)
    burst(event, {
      count: 24,
      colors: ["#d9923a", "#ffcf4a", "#e8a848", "#2fb0a0"],
      vy: -7,
      speed: 17,
      size: 46,
      spread: 60,
      life: 46,
      inFront: 8,
    })
    shakeBy(MOST_SHAKE)
  },
  burst(event, { burst, ring, glow }) {
    const colors = SHOT_COLORS[event.shot]
    glow(event, 80, colors[0], 10)
    burst(event, { count: 7, colors, speed: 7, size: 20, life: 22 })
    if (event.shot === "soup") {
      ring(event, 130, SOUP)
      burst(event, { count: 8, colors, vy: -6, speed: 11, size: 24 })
    }
  },
  sentBack(event, { burst, crack, glow, say, shakeBy }, run) {
    const { x, y } = event
    crack(event, {
      way: wayTo(event.direction),
      reach: 100,
      colors: [WHITE, ...INK_COLORS],
      count: 9,
    })
    glow(event, 150, "#d9ff7a", 12)
    burst(event, {
      count: 10,
      colors: INK_COLORS,
      vx: event.direction * 11,
      speed: 8,
      size: 24,
      headStart: 2,
    })
    say("back!", { x, y: y - 80 }, { color: "#d9ff7a", busy: mustBeSeen(run) })
    shakeBy(10)
  },
  bounced(event, { burst }) {
    burst(event, {
      count: 5,
      colors: INK_COLORS,
      vy: -5,
      speed: 5,
      size: 20,
    })
  },
  splash(event, { burst, ring, dust, shakeBy }) {
    ring(event, 170, INK_COLORS)
    dust(event, { count: 8, speed: 9 })
    burst(event, {
      count: 18,
      colors: INK_COLORS,
      vy: -9,
      speed: 13,
      size: 32,
      inFront: 5,
    })
    shakeBy(18)
  },
  crash(event, { burst, crack, ring, glow, say, shakeBy }) {
    const { x, y } = event
    ring(event, 210, GOLD)
    glow(event, 260, GOLD[0])
    for (const side of [-1, 1]) {
      crack(event, {
        way: wayTo(side),
        reach: 130,
        colors: [WHITE, ...GOLD],
        count: 8,
      })
    }
    burst(event, {
      count: 16,
      colors: [...GOLD, WHITE],
      vy: -7,
      speed: 15,
      size: 32,
      headStart: 2,
      inFront: 5,
    })
    say("bonk!", { x, y: y - 90 }, { color: "#ffe08a", size: 0.9 })
    shakeBy(24)
  },
  grief(event, { burst, glow, say, shakeBy }, run) {
    const { x, y, what } = event
    // It lies open now, and that has a sign of its own: this is to leave it room.
    glow(event, 200, GOLD[0], 12)
    burst(event, {
      count: 9,
      colors: [...GOLD, WHITE],
      vy: -8,
      speed: 14,
      size: 34,
      inFront: 6,
    })
    const words = SAYS[what]
    const at = { x, y: y - 130 }
    say(words, at, { color: "#ffe08a", size: 1, busy: mustBeSeen(run) })
    shakeBy(what === "robbed" ? 6 : 24)
  },
  chime(event, { ring }) {
    ring(event, 90, GOLD)
  },
} satisfies Partial<Shows>
