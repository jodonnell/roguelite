import { middleOf } from "@/src/sim/body"
import type { PropName } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { propGlass } from "../things/props"
import { chance } from "../between"
import { GOLD, wayTo } from "./look"
import { OWN_SCALE } from "../size"
import { showChest } from "../moments/chest"
import type { Shows, Tools } from "./show"

const PROP_COLORS: Readonly<Record<PropName, readonly string[]>> = {
  jar: ["#ff9a2e", "#ffb84a", "#a55c3a"],
  chest: ["#c9743a", "#ffd45a", "#8a4a2c"],
  trove: ["#dfe8ff", "#aebfe8", "#ffd45a"],
  hoard: ["#a45cf0", "#ffd45a", "#6a3ac0"],
  trunk: ["#f0559a", "#ffd45a", "#fbeecb"],
}
const CAKE = ["#ffd9a0", "#e8a860", "#fff0c4"]

/** Coins fly to where the gold is counted. */
const PURSE = { x: 50 * OWN_SCALE, y: 102 * OWN_SCALE }

/** The jar or chest that stood there in the last step breaks into its panes. */
const wreck = (
  kind: PropName,
  x: number,
  { dust, wrecks, before }: Tools,
  run: Run,
) => {
  const { props } = run.rooms[run.at]
  const prop = before.props.find(
    (one) => one.kind === kind && one.x === x && !props.includes(one),
  )
  if (!prop) return
  const looks = propGlass[kind]
  wrecks.shatter(looks[prop.id % looks.length], prop, run.hero.facing)
  dust(prop, { count: kind === "jar" ? 5 : 9, speed: 5 })
}

/** Jars and chests, and what comes out of them. */
export const loot = {
  propHit(event, tools, run) {
    const { burst, crack, shakeBy } = tools
    const { x, prop, isBroken } = event
    const { hero } = run
    const colors = PROP_COLORS[prop]
    const way = wayTo(hero.facing)
    crack(event, { way, reach: isBroken ? 70 : 52, colors, count: 7 })
    burst(event, {
      count: isBroken ? 7 : 4,
      colors,
      vx: hero.facing * 5,
      vy: -6,
      speed: 8,
      size: 20,
    })
    if (isBroken) wreck(prop, x, tools, run)
    shakeBy(isBroken ? 7 : 4)
    if (prop !== "jar") showChest(event, prop, isBroken, tools)
  },
  coin(event, { glint, send, corner }) {
    glint(event, 0.8, GOLD[1])
    const { x, y, scale } = corner()
    send(event, { x: x + PURSE.x / scale, y: y + PURSE.y / scale })
  },
  fine(event, { burst, glow, numbers }) {
    const { x, y } = event
    glow(event, 120, "#ffd45a")
    burst(event, { count: 10, colors: GOLD, vy: -5, speed: 8, size: 20 })
    numbers.gold(event.value, { x, y: y - 74 })
  },
  // The last blow has its ring and its beams, so this is only what the gold adds to them.
  cleared(event, { glow, burst }) {
    glow(event, 260, GOLD[0], 26)
    burst(event, { count: 8, colors: GOLD, vy: -10, speed: 9, size: 20 })
  },
  // Brighter, and at the hero: this is for how it fought.
  quick(event, { ring, beams, glow, glint, after }, run) {
    const at = middleOf(run.hero)
    if (!event.isWhole) {
      glow(at, 200, GOLD[0], 20)
      return
    }
    ring(at, 240, [GOLD[1], GOLD[0]], 24)
    beams(at, 300, GOLD, 30)
    glow(at, 280, GOLD[1], 22)
    for (let i = 0; i < 5; i += 1) {
      const from = {
        x: event.x + chance(-50, 50),
        y: event.y + chance(-60, 30),
      }
      after(i * 3, () => glint(from, chance(1, 1.7), GOLD[1]))
    }
  },
  cake(event, { burst, glow, glint, numbers, after }, run) {
    const { x, y } = event
    const { hero } = run
    glow(middleOf(hero), 170, "#a5f08a", 26)
    burst(event, { count: 8, colors: CAKE, vy: -4, speed: 5, size: 18 })
    // It does good: small lights rise from him.
    for (let i = 0; i < 6; i += 1) {
      const from = {
        x: x + (i % 2 ? 1 : -1) * chance(34, 66),
        y: hero.y - chance(10, hero.height),
      }
      after(i * 4, () => glint(from, chance(0.6, 1.1), "#c8ffb0"))
    }
    numbers.heal(event.value, { x, y: y - 100 })
  },
} satisfies Partial<Shows>
