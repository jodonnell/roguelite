import { CELL } from "@/src/sim/grid"
import { isInSight } from "@/src/sim/sight"
import type { CandleName } from "@/src/sim/candles"
import { keysOf } from "@/src/sim/candles/keys"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { GOLD, STONE, WHITE } from "./look"
import type { Shows, Tools } from "./show"

const PINK = ["#ff9ccc", "#fff3dc", "#ffcf4a"]
const MINT = ["#8ff0d0", "#e8fff4", "#3fc0a0"]
const VIOLET = ["#c9a2ff", "#efe0ff", "#a47cf0"]
const SOUP = ["#ffb45a", "#fff0dc", "#8fb4f0"]
const LIGHT = ["#5f9cff", "#fff2c0", WHITE]
const DARK = ["#4a3a9e", "#fff0c8", "#2c1c64"]
const TEAL = ["#4fe6dc", "#d6fff4", "#1f9aa8"]
const TEMPER = ["#ffb03a", "#fff2b8", WHITE]

type CandleEvent = Extract<GameEvent, { type: "candle" }>
type Show = (event: CandleEvent, tools: Tools, run: Run) => void

/** What Treasurer Grabbeth has to say. He always has something to say. */
const GREETINGS = ["Mine!", "Finders keepers!", "I say!", "Fees, dear!"]
const FAREWELLS = ["Toodle-oo!", "Much obliged!", "Ta-ta!"]
const oneOf = (all: readonly string[], step: number) => all[step % all.length]

const showFound = (
  event: CandleEvent,
  { ring, glow, burst, say }: Tools,
  words: string,
) => {
  const { x, y } = event
  ring(event, 200, TEAL, 26)
  glow(event, 280, TEAL[0])
  burst(event, { count: 16, colors: TEAL, vy: -7, speed: 9, size: 24 })
  const over = { x, y: Math.max(150, y - 190) }
  say(words, over, { color: TEAL[1], size: 0.62 })
}

const shows: Partial<Record<CandleName, Record<string, Show>>> = {
  treasurersCandle: {
    comes(event, { burst, ring, say }, { step }) {
      const { x, y } = event
      ring(event, 130, PINK)
      burst(event, { count: 10, colors: PINK, speed: 8, size: 24 })
      const over = { x, y: y - 110 }
      say(oneOf(GREETINGS, step), over, { color: PINK[0], size: 0.62 })
    },
    snatches(event, { glint, burst }) {
      glint(event, 1.4, GOLD[1])
      burst(event, { count: 3, colors: GOLD, vy: -4, speed: 4, size: 14 })
    },
    leaves(event, { burst, say }, { step }) {
      const { x, y } = event
      burst(event, { count: 12, colors: PINK, vy: -3, speed: 7, size: 24 })
      const at = { x, y: Math.max(150, y) }
      say(oneOf(FAREWELLS, step), at, { color: PINK[0], size: 0.62 })
    },
  },
  soreLoser: {
    sore(event, { ring, glow, burst, say, shakeBy }) {
      const { x, y, reach } = event
      ring(event, 150, TEMPER, 22)
      glow(event, 230, TEMPER[0])
      burst(event, { count: 12, colors: TEMPER, vy: -7, speed: 9, size: 26 })
      say("Hmph!", { x, y: y - reach / 2 - 60 }, { color: TEMPER[0] })
      shakeBy(6)
    },
  },
  stubbornStub: {
    rises(event, { ring, glow, burst }) {
      ring(event, 130, MINT, 22)
      glow(event, 210, MINT[0])
      burst(event, { count: 12, colors: MINT, vy: -8, speed: 8, size: 26 })
    },
  },
  backtalker: {
    struck(event, { burst }) {
      const { x, y } = event
      const from = { x, y: y - 50 }
      burst(from, { count: 9, colors: VIOLET, vy: -4, speed: 6, size: 26 })
    },
    right(event, { crack }) {
      crack(event, { way: 0, reach: 130, colors: VIOLET, count: 7 })
    },
    left(event, { crack }) {
      crack(event, { way: Math.PI, reach: 130, colors: VIOLET, count: 7 })
    },
  },
  lodger: {
    leaves({ x, y }, { ring, glow, burst, say }) {
      const middle = { x, y: y - 50 }
      ring(middle, 190, GOLD, 26)
      glow(middle, 260, GOLD[0])
      burst(middle, { count: 16, colors: GOLD, vy: -8, speed: 8, size: 24 })
      say("The rent!", { x, y: y - 170 }, { color: GOLD[0], size: 0.7 })
    },
  },
  secondHelping: {
    comes({ x, y }, { say, ring }) {
      ring({ x, y }, 120, SOUP)
      say("Soup!", { x, y: y + 110 }, { color: SOUP[1], size: 0.72 })
    },
    served(event, { ring, glow, burst, say }) {
      const { x, y } = event
      ring(event, 210, SOUP, 24)
      glow(event, 300, SOUP[0])
      burst(event, { count: 16, colors: SOUP, vy: -7, speed: 8, size: 24 })
      say("Mmm!", { x, y: Math.max(150, y - 260) }, { color: SOUP[1] })
    },
    breaks(event, { burst, ring }) {
      ring(event, 130, SOUP)
      burst(event, { count: 12, colors: SOUP, vy: -5, speed: 9, size: 24 })
    },
  },
  shortWick: {
    flares(event, { ring, glow, burst }) {
      ring(event, 210, LIGHT, 22)
      glow(event, 320, LIGHT[1])
      burst(event, { count: 14, colors: DARK, speed: 13, size: 30 })
    },
    snaps(event, { ring, burst, shakeBy }) {
      ring(event, 120, DARK)
      burst(event, { count: 9, colors: DARK, speed: 8, size: 26 })
      shakeBy(12)
    },
  },
  turnkey: {
    thrown(event, { ring, burst }) {
      ring(event, 90, TEAL)
      burst(event, { count: 7, colors: TEAL, vy: -5, speed: 6, size: 18 })
    },
    caught(event, { ring }) {
      ring(event, 80, TEAL)
    },
    found(event, tools) {
      showFound(event, tools, "One more to go!")
    },
    unlocks(event, tools) {
      showFound(event, tools, "The boss’s door is open!")
    },
    rattles({ x, y }, { say, dust, shakeBy }, run) {
      const left = keysOf(run).filter(({ isFound }) => !isFound).length
      const words = left > 1 ? "Two keys are missing" : "One key is missing"
      // Clear of the wall that the door is at.
      const wide = run.rooms[run.at].grid[0].length * CELL
      const over = { x: x + (x > wide / 2 ? -190 : 190), y: y - 350 }
      say(words, over, { color: TEAL[1], size: 0.62 })
      dust({ x, y: y + 3 * CELL }, { count: 6, speed: 5 })
      shakeBy(6)
    },
  },
  hungryRoom: {
    comes({ x, y }, { say, shakeBy }) {
      say("grrrumble", { x, y: y - 210 }, { color: VIOLET[1], size: 0.7 })
      shakeBy(10)
    },
    opens(event, { dust, burst }) {
      dust(event, { count: 12, speed: 8 })
      burst(event, { count: 10, colors: STONE, vy: -5, speed: 7, size: 24 })
    },
    snaps({ x, y }, { burst, ring, say, shakeBy }) {
      const middle = { x, y: y - 50 }
      ring(middle, 130, VIOLET)
      burst(middle, { count: 10, colors: STONE, vy: -5, speed: 9, size: 26 })
      say("snap!", { x, y: y - 150 }, { color: WHITE, size: 0.8 })
      shakeBy(12)
    },
    full({ x, y }, { say }) {
      say("burp.", { x, y: y - 210 }, { color: VIOLET[1], size: 0.7 })
    },
  },
  lastWord: {
    falls(event, { ring, glow, burst, shakeBy }) {
      ring(event, 260, TEMPER, 26)
      glow(event, 340, WHITE)
      burst(event, { count: 22, colors: TEMPER, speed: 13, size: 30 })
      shakeBy(20)
    },
    rises(event, { ring, beams, burst, say, shakeBy }) {
      const { x, y } = event
      ring(event, 320, TEMPER, 28)
      beams(event, 420, TEMPER, 34)
      burst(event, { count: 24, colors: TEMPER, vy: -5, speed: 15, size: 32 })
      const over = { x, y: Math.max(190, y - 210) }
      say("One more thing!", over, { color: TEMPER[1], size: 0.9 })
      shakeBy(24)
    },
  },
}

/** What the candles at the gate do, one after the other. */
export const candles = {
  candle(event, tools, run) {
    if (!isInSight(event, run)) return
    shows[event.candle]?.[event.what]?.(event, tools, run)
  },
} satisfies Partial<Shows>
