import { Container, Graphics, type PointData } from "pixi.js"
import {
  type AnglerKnack,
  CARRY_STEPS,
  handOf,
} from "@/src/sim/heroes/knacks/angler"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import { INK } from "../../look"
import { createSpring } from "../../spring"
import type { KnackLook } from "./look"

const GOLD = "#ffcf4a"
const AQUA = "#1fb4c4"
const FOAM = "#c8fbff"
const CREAM = "#fff0cc"
const ROPE = "#e8cf9a"
const SPLASH = [AQUA, FOAM, "#7ae4ee", "#ffffff"]

/** The hook of a small boat, which points right, with its eye at 0, 0. */
const HOOK: Glass = [
  {
    points: [
      0, -5, 26, -5, 24, -15, 8, -24, -4, -36, 16, -33, 34, -20, 42, 0, 34, 20,
      16, 33, -4, 36, 8, 24, 24, 15, 26, 5, 0, 5,
    ],
    colors: [GOLD, "#ffe07a"],
    light: 1.3,
    isSharp: true,
    outer: 5,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
  {
    points: [-14, 0, -8, -9, 2, -9, 7, 0, 2, 9, -8, 9],
    colors: [CREAM],
    light: 1.2,
    outer: 4,
  },
]
const HOOK_SCALE = 0.86
/** How much further out the hand is seen while the hook flies. */
const STRETCH = 34

const FLYING: StreakLook = { colors: SPLASH, taper: 0.5, width: 0.8 }
/** The float on its line, in the gauge. */
const RING = { radius: 23, width: 9 }

const drawRope = (
  drawing: Graphics,
  from: PointData,
  to: PointData,
  /** How far it hangs through. */
  slack: number,
) => {
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + slack }
  for (const [color, width] of [
    [INK, 10],
    [ROPE, 5],
  ] as const) {
    drawing
      .moveTo(from.x, from.y)
      .quadraticCurveTo(middle.x, middle.y, to.x, to.y)
      .stroke({ color, width, cap: "round" })
  }
}

/** Twice over what sits on the boat, and down to its rim on both sides. */
const drawLashing = (
  drawing: Graphics,
  hero: PointData,
  foe: Readonly<{ x: number; y: number; width: number; height: number }>,
) => {
  const wide = Math.min(foe.width * 0.62, 70)
  const over = foe.y - Math.min(foe.height + 4, 110)
  for (const [color, width] of [
    [INK, 10],
    [ROPE, 5],
  ] as const) {
    drawing
      .moveTo(hero.x - 46, hero.y - 116)
      .quadraticCurveTo(foe.x - wide, over, foe.x, over)
      .quadraticCurveTo(foe.x + wide, over, hero.x + 50, hero.y - 114)
      .stroke({ color, width, cap: "round" })
  }
}

export const angler: KnackLook = {
  pictures: [HOOK],
  create() {
    const rings = createRings()
    const shards = createShards()
    const rope = new Graphics()
    const lashing = new Graphics()
    const hook = createPart(HOOK).view
    hook.scale.set(HOOK_SCALE)
    /** Each foe that flies leaves light behind. */
    const trails = new Map<number, ReturnType<typeof createStreaks>>()
    const flying = new Container()
    const dial = new Graphics()
    const sign = createPart(HOOK).view
    sign.scale.set(0.5)
    sign.rotation = Math.PI / 2
    sign.position.set(0, -9)
    const gauge = new Container({ children: [dial, sign] })
    const pop = createSpring(1, { stiffness: 0.3, damping: 0.72 })
    let shaking = 0
    let wasResting = false
    let lastStep = -1
    let isStill = false

    const feel = (run: Run) => {
      for (const event of run.events) {
        if (event.type === "room") {
          shards.clear()
          rings.clear()
          for (const { view } of trails.values()) view.destroy()
          trails.clear()
        }
        if (event.type !== "knack") continue
        const { x, y } = event
        const chest = { x, y: y - 40 }
        switch (event.what) {
          case "catch":
            shards.star(chest, 74)
            shards.burst(chest, { count: 9, colors: SPLASH, vy: -5, speed: 8 })
            break
          case "throw":
            rings.ring(chest, 80, [FOAM, AQUA])
            break
          case "crash":
            rings.ring({ x, y: y - 20 }, 105, [GOLD, ...SPLASH])
            shards.star(chest, 100)
            shards.burst(
              { x, y: y - 10 },
              { count: 22, colors: [...SPLASH, GOLD], vy: -9, speed: 12 },
            )
            break
          case "vault":
            shards.burst(
              { x, y: y - 6 },
              { count: 12, colors: SPLASH, vy: -4, speed: 8 },
            )
            break
          case "slip":
            shards.burst(chest, { count: 10, colors: [ROPE, CREAM], speed: 8 })
            break
          case "notYet":
            shaking = 12
            break
        }
      }
    }

    const follow = (run: Run, state: AnglerKnack) => {
      const { foes, grid } = run.rooms[run.at]
      for (const { id } of state.tosses) {
        const foe = foes.find((one) => one.id === id)
        if (!foe) continue
        let trail = trails.get(id)
        if (!trail) {
          trail = createStreaks()
          trail.begin(FLYING)
          trails.set(id, trail)
          flying.addChild(trail.view)
        }
        // Across the way that it flies.
        // It ends behind the foe, which is what is to be seen.
        const middle = {
          x: foe.x - foe.vx,
          y: foe.y - foe.vy - foe.height / 2,
        }
        const far = Math.hypot(foe.vx, foe.vy) || 1
        const [across, down] = [-foe.vy / far, foe.vx / far]
        const half = foe.height * 0.45
        trail.add({
          outer: { x: middle.x + across * half, y: middle.y + down * half },
          inner: { x: middle.x - across * half, y: middle.y - down * half },
        })
      }
      for (const trail of trails.values()) {
        trail.step((place, color) =>
          shards.burst(place, { count: 1, colors: [color], speed: 3 }),
        )
      }
      shards.step(grid)
      rings.step()
    }

    const drawLine = (run: Run, state: AnglerKnack, alpha: number) => {
      const { hero } = run
      const { phase, caught } = state
      rope.clear()
      lashing.clear()
      const foe = run.rooms[run.at].foes.find(({ id }) => id === caught)
      const at = placeOf(hero, alpha)
      const hand = handOf({ ...hero, ...at })
      const isOut = phase === "cast" || phase === "reel"
      hook.visible = isOut && Math.hypot(state.hookX, state.hookY) > 1
      if (hook.visible) {
        const x = hand.x + mix(state.wasHookX, state.hookX, alpha)
        const y = hand.y + mix(state.wasHookY, state.hookY, alpha)
        const isCast = phase === "cast"
        const from = {
          x: hand.x + (isCast ? hero.facing * STRETCH : 0),
          y: hand.y,
        }
        drawRope(rope, from, { x, y }, isCast ? 6 : 34)
        hook.position.set(x, y)
        hook.rotation = Math.atan2(state.aimY, state.aimX)
      }
      if (!foe) return
      const its = placeOf(foe, alpha)
      // It pulls itself up by the line, and lets go of it at the top.
      if (phase === "vault" && hero.vy < 0) {
        drawRope(rope, hand, { x: its.x, y: its.y - foe.height * 0.6 }, 0)
      }
      if (phase !== "carry") return
      const isUp = Math.hypot(its.x - at.x, its.y - at.y + 128) < 50
      if (isUp) drawLashing(lashing, at, { ...foe, ...its })
      else drawRope(rope, hand, { x: its.x, y: its.y - foe.height / 2 }, 0)
    }

    /** How long it holds, or how much of its rest is over. */
    const drawDial = ({ phase, steps, rest, restOf }: AnglerKnack) => {
      const isHeld = phase === "carry"
      const full = isHeld ? 1 - steps / CARRY_STEPS : 1 - rest / restOf
      const from = -Math.PI / 2
      dial.clear()
      dial
        .circle(0, 0, RING.radius)
        .fill({ color: INK, alpha: 0.75 })
        .stroke({ color: INK, width: RING.width + 5 })
        .circle(0, 0, RING.radius)
        .stroke({ color: "#4a4458", width: RING.width })
      if (full > 0.01) {
        dial
          .arc(0, 0, RING.radius, from, from + full * Math.PI * 1.9999)
          .stroke({
            color: isHeld ? GOLD : full < 1 ? "#7a8aa0" : AQUA,
            width: RING.width,
          })
      }
      sign.alpha = rest > 0 && !isHeld ? 0.45 : 1
    }

    return {
      behind: new Container({ children: [flying, rings.view] }),
      before: new Container({ children: [rope, hook, lashing, shards.view] }),
      gauge,
      step(run) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        feel(run)
        if (run.step !== lastStep) follow(run, state)
        isStill = run.step === lastStep || run.freeze > 0
        lastStep = run.step
        shaking = Math.max(0, shaking - 1)
        const isResting = state.rest > 0
        if (wasResting && !isResting) pop.kick(0.35)
        wasResting = isResting
        pop.step(1)
      },
      draw(run, alpha) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        const part = isStill ? 1 : alpha
        drawLine(run, state, part)
        drawDial(state)
        for (const trail of trails.values()) trail.draw(part)
        shards.draw(run.freeze > 0 ? 0 : alpha)
        rings.draw(part)
        gauge.scale.set(Math.max(0.5, pop.now()))
        gauge.x = Math.sin(shaking * 1.7) * shaking * 0.4
      },
    }
  },
}
