import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { GameEvent } from "@/src/sim/events"
import { isWon } from "@/src/sim/room"
import { createBag } from "../bag"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createSpring } from "../spring"
import type { QuirkLook } from "./look"

const MINT = ["#8fe6cf", "#a9f0dc", "#74d2bc"]
const LACE = "#e4fff4"
const DEEP = "#3f9a8c"

/** She has no feet any more: her skirt ends in a wisp. She looks to the right. */
const skirt: Glass = [
  {
    points: [
      -24, -52, 20, -52, 34, -22, 38, 4, 26, 18, 14, 6, 2, 24, -14, 12, -30, 34,
      -58, 30, -40, 14, -38, -14,
    ],
    colors: MINT,
    outer: 4.5,
    light: 1.05,
    cut: (x, y) => Math.floor((x + y * 0.4 + 90) / 24),
  },
  {
    points: [-20, -54, 18, -54, 24, -40, 0, -32, -26, -40],
    colors: [LACE],
    outer: 3.5,
    light: 1.2,
  },
  disc(0, -45, 5, 6, "#ffe08a", { outer: 3, light: 1.3 }),
]
const head: Glass = [
  // A bonnet, with its brim before her face.
  {
    points: [
      -34, 0, -36, -24, -22, -44, 0, -48, 18, -40, 14, -22, 6, 4, -14, 12,
    ],
    colors: [DEEP, "#4fae9e", "#368a7e"],
    outer: 4.5,
    light: 1,
    cut: (x, y) => Math.floor((x - y * 0.5 + 60) / 19),
  },
  disc(9, -14, 21, 21, "#c9f7e6", { outer: 4, light: 1.2 }),
  {
    points: [6, -40, 24, -40, 32, -26, 26, -27, 14, -30, -2, -22, -6, -30],
    colors: [LACE],
    outer: 3.5,
    light: 1.2,
  },
  {
    points: [28, -16, 38, -9, 27, -6],
    colors: ["#a9f0dc"],
    outer: 3,
    light: 1.2,
  },
  // Small round spectacles, and a mouth that has seen better.
  disc(6, -15, 7.5, 7.5, "#8cf5c8", { outer: 3, light: 1.6 }),
  disc(23, -15, 6.5, 7.5, "#8cf5c8", { outer: 3, light: 1.6 }),
  disc(8, -14, 2.4, 3, "#1a3a40", { outer: 1, light: 0.4 }),
  disc(24.5, -14, 2.4, 3, "#1a3a40", { outer: 1, light: 0.4 }),
  {
    points: [9, 1, 22, -1, 22, 2, 9, 4],
    colors: ["#2f6a68"],
    outer: 1.5,
    light: 0.6,
  },
]
const arm: Glass = [
  {
    points: [-6, -8, 22, -9, 24, 6, -4, 9],
    colors: MINT,
    outer: 4,
    light: 1.1,
    cut: (x) => (x < 9 ? 0 : 1),
  },
  disc(30, -2, 9, 9, "#c9f7e6", { outer: 3.5, light: 1.2 }),
  // The finger.
  {
    points: [27, -8, 29, -27, 35, -27, 35, -6],
    colors: ["#c9f7e6"],
    outer: 3,
    light: 1.2,
  },
]
const bag: Glass = [
  {
    points: [-11, 0, -8, -15, 8, -15, 11, 0, 7, 0, 5, -10, -5, -10, -7, 0],
    colors: [DEEP],
    outer: 3,
    isSharp: true,
  },
  {
    points: [-17, 0, 17, 0, 20, 21, -20, 21],
    colors: ["#b485f5", "#9a6ee0"],
    outer: 4,
    light: 1.1,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]

const BEHIND = 96
const OVER = 118
/** She has said enough for a while. */
const QUIET_STEPS = 330
const FIRST_AFTER = 70
/** She waits until there is peace, and nobody else speaks. */
const ASKS_AGAIN = 40

const LINES = {
  first: [
    "I am only here to watch, dear.",
    "In my day this hall had curtains.",
    "Don't mind me. I'm dead.",
    "Shoulders back. We have an audience.",
    "I came for the castle and stayed for the draught.",
  ],
  idle: [
    "Are we waiting for somebody?",
    "I died in the next room. It was drier then.",
    "Is that how one wears it now?",
    "The treasurer also stood about.",
    "Somebody should dust this.",
    "I had that window put in. You're welcome.",
    "One could sit down, if one could sit.",
    "I left a sandwich here in the old days.",
  ],
  hurt: [
    "I saw that coming, dear.",
    "Do step aside. It costs nothing.",
    "That will want a cold spoon.",
    "The last one would have jumped.",
    "Say thank you, and hit it back.",
    "It was winding up for a week.",
  ],
  fell: [
    "Very tidy.",
    "I never liked that one.",
    "We don't point with it, dear. Oh. Well done.",
    "It owed me a teapot.",
    "Wipe your feet on it.",
    "A little more wrist.",
  ],
  won: [
    "Light at last. Look at the state of it.",
    "This was the good parlor.",
    "One room. I once did nine before breakfast.",
    "Now leave the window open.",
    "I'd call that adequate. Don't let it go to your head.",
  ],
  room: [
    "It wasn't here yesterday.",
    "Wipe your feet.",
    "This wall used to be a floor.",
    "Something smells of toll.",
    "Ah. The room where I lost my patience.",
  ],
  coin: ["Put it by, dear.", "Is that all?", "A third of that is mine."],
  helpedUp: [
    "Up. Not on my carpet.",
    "Once, dear. I shan't do this twice.",
    "Nobody lies down in this company without asking.",
  ],
}
type Cause = keyof typeof LINES

/** Any higher in the picture, and what she says would be over her face. */
const HIGHEST = 260

export const chairwoman: QuirkLook = ({ speak, glow, ring, burst }) => {
  const parts = {
    bag: createPart(bag).view,
    skirt: createPart(skirt).view,
    arm: createPart(arm).view,
    head: createPart(head).view,
  }
  const body = new Container({ children: Object.values(parts) })
  const behind = new Container({ children: [body] })
  const bags = Object.fromEntries(
    Object.entries(LINES).map(([cause, lines]) => [cause, createBag(lines)]),
  ) as Record<Cause, () => string>
  const soft = { stiffness: 0.02, damping: 0.84 }
  const across = createSpring(0, soft)
  const up = createSpring(0, soft)
  let isPlaced = false
  let facing = 1
  let quiet = FIRST_AFTER
  let still = 0
  let isFirst = true
  /** She wags her finger while she speaks. */
  let wagging = 0
  let sinceHelp = 1000
  /** The upper edge of what was seen last. */
  let top = 0

  const placeNow = () => ({ x: across.now(), y: up.now() })
  const say = (cause: Cause) => {
    const isSaid = speak(bags[cause](), () => {
      const { x, y } = placeNow()
      return { x: x + facing * 14, y: y - 112 }
    })
    quiet = isSaid ? QUIET_STEPS : ASKS_AGAIN
    if (isSaid) wagging = 90
    return isSaid
  }

  return {
    behind,
    step(run) {
      const { hero, events, freeze, rooms, at, ending } = run
      const has = (type: GameEvent["type"]) =>
        events.some((event) => event.type === type)
      if (has("room")) isPlaced = false
      const wide = rooms[at].grid[0].length * CELL
      const wanted = {
        x: Math.max(60, Math.min(wide - 60, hero.x - hero.facing * BEHIND)),
        y: Math.max(150, hero.y - OVER),
      }
      if (!isPlaced) {
        across.set(wanted.x)
        up.set(wanted.y)
        isPlaced = true
      }
      if (has("helpedUp")) {
        sinceHelp = 0
        for (const reach of [90, 170, 260])
          ring({ x: hero.x, y: hero.y - 60 }, reach, MINT)
        glow({ x: hero.x, y: hero.y - 60 }, 260, "#74d2bc")
        burst(
          { x: hero.x, y: hero.y - 40 },
          {
            count: 22,
            colors: [...MINT, LACE],
            vy: -7,
            speed: 7,
            size: 25,
            gravity: 0.05,
            life: 50,
          },
        )
        say("helpedUp")
      }
      if (freeze > 0) return
      sinceHelp += 1
      wagging = Math.max(0, wagging - 1)
      quiet -= 1
      facing = Math.sign(hero.x - across.now()) || 1
      // She is right beside her ringer while she pulls it up.
      const isHelping = sinceHelp < 40
      across.step(isHelping ? hero.x - facing * 60 : wanted.x)
      up.step(isHelping ? hero.y - 60 : Math.max(top + HIGHEST, wanted.y))
      still = Math.abs(hero.vx) > 1 || hero.move !== "free" ? 0 : still + 1
      if (quiet > 0 || ending) return
      if (isFirst) {
        isFirst = !say("first")
      } else if (has("heroHurt")) say("hurt")
      else if (has("foeFell")) say(isWon(rooms[at]) ? "won" : "fell")
      else if (has("room")) say("room")
      else if (has("coin") && quiet < -200) say("coin")
      else if (still > 150) say("idle")
    },
    draw(_, __, ___, time, seen) {
      top = seen.y
      const { x, y } = placeNow()
      behind.position.set(x, y + Math.sin(time * 0.045) * 7)
      behind.scale.set(0.92 * facing, 0.92)
      behind.alpha = 0.72 + Math.sin(time * 0.03) * 0.06
      body.rotation = Math.sin(time * 0.032) * 0.05
      parts.head.position.set(2, -58)
      parts.head.rotation = wagging
        ? Math.sin(time * 0.2) * 0.08
        : Math.sin(time * 0.04) * 0.04
      parts.arm.position.set(16, -31)
      parts.arm.rotation = wagging ? -0.35 + Math.sin(time * 0.33) * 0.3 : 0.5
      parts.bag.position.set(-26, -22)
      parts.bag.rotation = Math.sin(time * 0.045 - 1) * 0.2
    },
  }
}
