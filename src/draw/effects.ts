import type { Container } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { Box } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import { isPlunging } from "@/src/sim/hero"
import type { Prop, PropName } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import {
  MOST_SHAKE,
  WHITE,
  GOLD,
  PAPER,
  AIR,
  MINT,
  PRESENT,
  RAIN,
  SOUP,
  CAKE,
  STONE,
  PROP_COLORS,
  SHOT_COLORS,
  QUARREL,
  chance,
  middleOf,
  bladeLightOf,
  wayTo,
} from "./effects/look"
import { goOn } from "./effects/falls"
import { showEvent } from "./effects/index"
import { createPops } from "./effects/pops"
import type { Finale, Tools } from "./effects/show"
import { findLooks } from "./finds/index"
import { heroLooks } from "./heroes"
import { shutDoor } from "./sparks/doors"
import { createNumbers } from "./sparks/numbers"
import { createSparks } from "./sparks/sparks"
import { createWrecks } from "./sparks/wrecks"
import { FONT, STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { propGlass } from "./things/props"

/*
 * What is only there to be felt: splinters, light, numbers and the shaking of the
 * screen. It goes by the game's steps, but nothing in the game depends on it.
 *
 * What happens all the time is small. Only what is rare may be large, and then it
 * is behind the hero and the foes, so that nobody loses sight of them.
 */

type Effects = Readonly<{
  /** What goes behind the foes and the hero, and what goes before them. */
  behind: Container
  front: Container
  step: (run: Run) => void
  draw: (alpha: number) => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

/** Rings wider than this are followed by others. */
const WIDE_RING = 500

const SHAKE_FADE = 0.86

/** Coins fly to where the gold is counted. */
const PURSE = { x: 50, y: 102 }
/** A door shuts when the hero can be seen again. */
const SHUT_AFTER = 22
const GLINT_EVERY = 50

export const createEffects = (
  comfort: Pick<Comfort, "shake" | "flashes">,
): Effects => {
  const sparks = createSparks(FONT, () => comfort.flashes)
  const { burst, crack, ring, glow, dust, glint } = sparks
  const wrecks = createWrecks()
  // They fall behind the hero, who has to be seen.
  sparks.behind.addChild(wrecks.view)
  const numbers = createNumbers(FONT)
  const { say } = numbers
  const pops = createPops()
  sparks.front.addChild(pops.view, numbers.view)
  let shaking = 0
  let isStill = false
  let finale: Finale | null = null
  /** What is to be seen only after some steps. */
  let later: { steps: number; show: () => void }[] = []

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  const after = (steps: number, show: () => void) => later.push({ steps, show })
  const before: Tools["before"] = { foes: [] }
  let propsBefore: readonly Prop[] = []

  /** The jar or chest that stood there in the last step breaks into its panes. */
  const wreck = (kind: PropName, x: number, run: Run) => {
    const { props } = run.rooms[run.at]
    const prop = propsBefore.find(
      (one) => one.kind === kind && one.x === x && !props.includes(one),
    )
    if (!prop) return
    const looks = propGlass[kind]
    wrecks.shatter(looks[prop.id % looks.length], prop, run.hero.facing)
    dust(prop, { count: kind === "chest" ? 9 : 5, speed: 5 })
  }

  const shut = ({ left, right, top, bottom }: Box) => {
    const isTall = bottom - top > right - left
    const isLeft = left < STAGE_WIDTH / 2
    const inwards = isLeft ? 1 : -1
    // All of it comes from the edge that the hero sees.
    const edge = isLeft ? right : left
    const long = isTall ? bottom - top : right - left
    for (let at = CELL / 4; at < long; at += CELL / 2) {
      const from = isTall
        ? { x: edge, y: top + at }
        : { x: left + at, y: top < STAGE_HEIGHT / 2 ? bottom : top }
      burst(from, {
        count: 3,
        colors: STONE,
        vx: isTall ? inwards * 8 : 0,
        vy: -3,
        speed: 5,
        size: 36,
        life: 40,
      })
    }
    const foot = isTall
      ? { x: edge, y: bottom }
      : { x: (left + right) / 2, y: top }
    dust(foot, { count: 16, vx: isTall ? inwards * 3 : 0, speed: 9, size: 34 })
    glint({ x: foot.x, y: (top + bottom) / 2 }, 2, GOLD[1])
  }

  const tools: Tools = {
    ...sparks,
    numbers,
    say,
    shakeBy,
    after,
    before,
    celebrate(boss) {
      finale = boss
    },
  }

  const show = (event: GameEvent, run: Run) => {
    showEvent(event, tools, run)
    const { x, y } = event
    const { hero } = run
    const bladeLight = bladeLightOf(run)
    switch (event.type) {
      case "ring":
        for (const [i, reach] of [120, 260, 420].entries()) {
          ring(event, reach, GOLD, 18 + i * 7)
        }
        glow(event, 240, "#ffd45a")
        say("ding!", { x, y: y - 80 }, { color: "#ffe08a" })
        shakeBy(4)
        break
      case "wardBroke":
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
        break
      case "propHit": {
        const { prop, isBroken } = event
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
        if (isBroken) wreck(prop, x, run)
        shakeBy(isBroken ? 7 : 4)
        break
      }
      case "coin":
        glint(event, 0.8, GOLD[1])
        sparks.send(event, PURSE)
        break
      case "fine":
        glow(event, 120, "#ffd45a")
        burst(event, { count: 10, colors: GOLD, vy: -5, speed: 8, size: 20 })
        numbers.gold(event.value, { x, y: y - 74 })
        break
      case "cake":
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
        break
      case "burst": {
        const colors = SHOT_COLORS[event.shot]
        glow(event, 80, colors[0], 10)
        burst(event, { count: 7, colors, speed: 7, size: 20, life: 22 })
        if (event.shot === "soup") {
          ring(event, 130, SOUP)
          burst(event, { count: 8, colors, vy: -6, speed: 11, size: 24 })
        }
        break
      }
      case "found":
        ring({ x, y: y - 70 }, 170, GOLD, 24)
        glow({ x, y: y - 70 }, 230, GOLD[0], 24)
        burst(
          { x, y: y - 40 },
          { count: 12, colors: [...GOLD, ...AIR], vy: -6, speed: 9, size: 24 },
        )
        break
      case "take":
        ring({ x, y: y - 70 }, 110, [...bladeLight, ...GOLD])
        dust(event, { count: 6, speed: 5 })
        glint({ x, y: y - 120 }, 1.4)
        shakeBy(5)
        break
      case "charged":
        // It glares by itself. This only says that now is the time.
        ring({ x, y: y - 70 }, 120, GOLD, 13)
        glow({ x, y: y - 70 }, 200, GOLD[0])
        shakeBy(5)
        break
      case "toll":
        ring({ x, y: y - 30 }, 270, GOLD, 22)
        glow({ x, y: y - 30 }, 170, GOLD[2])
        dust(event, { count: 14, speed: 13, size: 32 })
        shakeBy(18)
        break
      case "catch":
        glint(event, 1, GOLD[1])
        break
      case "scoop":
        ring(event, 70, SOUP, 13)
        say("soup!", { x, y: y - 110 }, { color: SOUP[1] })
        break
      case "serve":
        burst(event, {
          count: 6,
          colors: SOUP,
          vx: event.direction * 10,
          vy: -3,
          speed: 5,
          size: 20,
        })
        shakeBy(5)
        break
      case "rustle":
        burst(event, {
          count: 2 * event.length,
          colors: PAPER,
          vy: 1,
          speed: 3,
          size: 14,
          gravity: 0.12,
        })
        break
      case "tear":
        for (let cell = 0.5; cell < event.length; cell += 1) {
          const from = { x: x + (cell - event.length / 2) * CELL, y }
          burst(from, {
            count: 4,
            colors: PAPER,
            vy: 2,
            speed: 6,
            size: 34,
            gravity: 0.2,
            life: 44,
          })
        }
        shakeBy(4)
        break
      case "cast":
        ring(event, 60, SHOT_COLORS.firefly, 13)
        glow(event, 120, "#d9ff7a")
        glint(event, 1.1, "#f4ffd0")
        break
      case "moth":
        burst(event, {
          count: 14,
          colors: ["#f5ecd2", "#c9b98d"],
          speed: 6,
          size: 20,
          gravity: -0.03,
        })
        say("flutter!", { x, y: y - 100 }, { color: "#f5ecd2" })
        shakeBy(6)
        break
      case "quarrel":
        ring(event, 210, ["#ffe08a", "#e0a0ff", WHITE])
        burst(event, { count: 14, colors: QUARREL, vy: -6, speed: 9, size: 26 })
        shakeBy(9)
        break
      case "pump":
        ring(event, 150, SHOT_COLORS.groan)
        glow(event, 200, "#5ad8d0")
        shakeBy(6)
        break
      case "hiccup":
        say("hic!", { x, y: y - 160 }, { color: WHITE })
        break
      case "thud":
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
        break
      case "crack":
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
        break
      case "find": {
        const { colors } = findLooks[event.find]
        const { reach } = event
        ring(event, reach, colors)
        if (reach > WIDE_RING) {
          for (const part of [0.35, 0.68]) ring(event, reach * part, colors)
        }
        glow(event, reach * 1.2, colors[0])
        burst(event, {
          count: Math.min(12, 3 + Math.round(reach / 40)),
          colors,
          speed: 4 + reach / 50,
          size: 22,
          inFront: 2,
        })
        pops.add(event, event.find)
        break
      }
      case "bundle":
        glow(event, 150, PRESENT[0])
        burst(event, { count: 12, colors: PRESENT, vy: -7, speed: 8, size: 24 })
        break
      case "umbrella":
        ring({ x, y: y - 130 }, 130, RAIN)
        burst(
          { x, y: y - 140 },
          { count: 14, colors: RAIN, vy: -3, speed: 9, size: 20 },
        )
        break
      case "gained": {
        const { colors } = findLooks[event.find]
        const over = { x, y: y - 150 }
        for (const reach of [90, 170]) ring(over, reach, colors)
        glow(over, 240, colors[0])
        burst(over, { count: 14, colors, speed: 9, size: 24, gravity: 0.1 })
        break
      }
      case "room": {
        pops.clear()
        sparks.clear()
        wrecks.clear()
        numbers.clear()
        later = []
        finale = null
        const side = Math.sign(hero.vx)
        if (hero.isGrounded) dust(event, { count: 6, vx: side * 3, speed: 5 })
        const door = shutDoor(run)
        if (door) after(SHUT_AFTER, () => shut(door))
        break
      }
      case "swing":
      case "cards":
      case "browse":
      case "tooDear":
        break
    }
  }

  /** What a hero that is very fast leaves behind, all along its way. */
  const trail = (run: Run) => {
    const { hero, heir } = run
    const isFalling = isPlunging(hero)
    if (hero.move !== "dash" && !isFalling) return
    const colors = [...bladeLightOf(run), heroLooks[heir.hero].ownColors[0]]
    const { x, y, height, width } = hero
    for (let i = 0; i < 2; i += 1) {
      // Each in a part of its own, so that they never lie in a heap.
      const part = (i + Math.random()) / 2
      const at = isFalling
        ? { x: x + (part - 0.5) * width * 1.3, y: y - height - 20 }
        : { x: x - hero.facing * 30, y: y - 12 - part * (height - 16) }
      const color = colors[Math.floor(Math.random() * colors.length)]
      sparks.streak(at, isFalling ? Math.PI / 2 : 0, chance(46, 104), color)
    }
  }

  /** Coins ring when they touch the floor, and catch the light where they lie. */
  const glitter = (run: Run) => {
    for (const { look, age, x, y, vy, isGrounded, isTaken } of run.rooms[run.at]
      .loot) {
      if (look !== "coin" || isTaken) continue
      const hasBounced = isGrounded && vy < -3
      const isLit = isGrounded && (age + Math.floor(x)) % GLINT_EVERY === 0
      if (hasBounced || isLit) glint({ x: x + 5, y: y - 20 }, 0.6, GOLD[1])
    }
  }

  return {
    behind: sparks.behind,
    front: sparks.front,
    step(run) {
      for (const event of run.events) show(event, run)
      const { foes, props, grid } = run.rooms[run.at]
      before.foes = foes
      propsBefore = props
      // They are read while all else stands still.
      numbers.step()
      shaking *= SHAKE_FADE
      // While all stands still, the splinters hang in the air as well.
      isStill = run.freeze > 0
      if (isStill) return
      sparks.step(grid)
      wrecks.step(grid)
      trail(run)
      glitter(run)
      const due = later.filter(({ steps }) => steps <= 0)
      later = later.filter(({ steps }) => steps > 0)
      for (const one of later) one.steps -= 1
      for (const one of due) one.show()
      if (finale) {
        goOn(finale, tools)
        finale =
          finale.steps > 0 ? { ...finale, steps: finale.steps - 1 } : null
      }
      pops.step()
    },
    draw(alpha) {
      sparks.draw(isStill ? 0 : alpha)
      wrecks.draw(isStill ? 0 : alpha)
      numbers.draw(alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7 * comfort.shake,
      y: chance(-shaking, shaking) * 0.7 * comfort.shake,
    }),
  }
}
