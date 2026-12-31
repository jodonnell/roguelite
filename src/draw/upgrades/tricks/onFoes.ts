import type { Graphics } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import { INK } from "@/src/draw/look"
import type { Foe } from "@/src/sim/foes/foe"
import { dustOf } from "@/src/sim/tricks/bought/bakersDozen"
import { gossipOf } from "@/src/sim/tricks/bought/gossip"
import { grudgesOf } from "@/src/sim/tricks/bought/oldGrudges"
import { ripeOf, SWELLS_STEPS } from "@/src/sim/tricks/bought/overripe"
import type { Moment, TrickView } from "./look"

/*
 * Small signs on foes that something was done to. They stand over the head or lie
 * on the body, and never on the eyes, which say what it is about to do.
 */

/** The foes in sight, each with where it is now. */
const each = (
  { run, alpha }: Moment,
  show: (foe: Foe, x: number, y: number) => void,
) => {
  for (const foe of run.rooms[run.at].foes) {
    const { x, y } = placeOf(foe, alpha)
    show(foe, x, y)
  }
}

/** A speech bubble with three dots, over whoever is being talked about. */
export const createGossip = (): TrickView => ({
  draw(moment) {
    const { run, now, over } = moment
    const { heard } = gossipOf(run)
    each(moment, (foe, x, y) => {
      const entry = heard.find(({ id }) => id === foe.id)
      const since = entry ? now - entry.step : Infinity
      // While it winds up, only its warning is over its head.
      if (since > 300 || since < 0 || foe.mood === "windup") return
      const size = Math.min(1, since / 6) * (since > 270 ? 0.75 : 1)
      const at = { x: x + foe.width * 0.4 + 12, y: y - foe.height - 30 }
      const wide = 27 * size
      const high = 17 * size
      over
        .poly([
          at.x - wide,
          at.y - high * 0.6,
          at.x - wide * 0.7,
          at.y - high,
          at.x + wide * 0.8,
          at.y - high,
          at.x + wide,
          at.y - high * 0.4,
          at.x + wide * 0.9,
          at.y + high * 0.8,
          at.x - wide * 0.2,
          at.y + high,
          at.x - wide * 0.7,
          at.y + high * 1.8,
          at.x - wide * 0.65,
          at.y + high,
          at.x - wide,
          at.y + high * 0.7,
        ])
        .fill("#d8ecff")
        .stroke({ color: INK, width: 4, join: "round" })
      for (const i of [-1, 0, 1]) {
        const hop = Math.max(0, Math.sin(now * 0.2 - i)) * 4 * size
        over
          .circle(at.x + i * 13 * size, at.y - hop, 3.6 * size)
          .fill("#3a5ac8")
      }
    })
  },
})

/** A note with a name on it that has been underlined twice. */
export const createOldGrudges = (): TrickView => ({
  draw(moment, level) {
    const { run, now, over } = moment
    const names = grudgesOf(run, level)
    each(moment, (foe, x, y) => {
      if (!names.includes(foe.kind) || foe.mood === "windup") return
      const at = {
        x: x - foe.width * 0.3,
        y: y - foe.height - 30 + Math.sin(now * 0.08 + foe.id) * 3,
      }
      const corner = (dx: number, dy: number) => [at.x + dx, at.y + dy]
      over
        .poly([
          ...corner(-14, -17),
          ...corner(9, -19),
          ...corner(15, -12),
          ...corner(16, 16),
          ...corner(-13, 18),
        ])
        .fill("#fff2cc")
        .stroke({ color: INK, width: 4, join: "round" })
      for (const [down, long] of [
        [-6, 16],
        [3, 18],
        [10, 18],
      ]) {
        over
          .moveTo(at.x - 8, at.y + down)
          .lineTo(at.x - 8 + long, at.y + down - 1)
        over.stroke({ color: down < 0 ? "#3a2f6a" : "#c98a1e", width: 3 })
      }
    })
  },
})

/** A stalk and a leaf grow out of whoever is ripe, and drops stand on its skin. */
const drawStalk = (over: Graphics, x: number, top: number, sway: number) => {
  over
    .moveTo(x, top + 8)
    .quadraticCurveTo(x + 2, top - 8, x + 9 + sway, top - 18)
    .stroke({ color: INK, width: 11, cap: "round" })
  over
    .moveTo(x, top + 8)
    .quadraticCurveTo(x + 2, top - 8, x + 9 + sway, top - 18)
    .stroke({ color: "#8a5a34", width: 5, cap: "round" })
  over
    .poly([
      x + 8 + sway,
      top - 14,
      x + 20 + sway,
      top - 30,
      x + 42 + sway,
      top - 26,
      x + 30 + sway,
      top - 10,
    ])
    .fill("#7ad86a")
    .stroke({ color: INK, width: 4, join: "round" })
}

export const createOverripe = (): TrickView => ({
  draw(moment) {
    const { run, now, alpha, over, under } = moment
    const { ripe, bursts } = ripeOf(run)
    each(moment, (foe, x, y) => {
      if ((ripe[foe.id] ?? -1) < run.step) return
      drawStalk(over, x, y - foe.height, Math.sin(now * 0.1 + foe.id) * 4)
      // On its back, as its face says what it is up to.
      for (const [dx, dy] of [
        [0.1, 0.25],
        [0.36, 0.42],
        [0.26, 0.72],
      ]) {
        over.circle(
          x - foe.facing * foe.width * dx,
          y - foe.height * (1 - dy),
          5,
        )
        over.fill("#f48ae0").stroke({ color: INK, width: 2.5 })
      }
    })
    for (const { x, y, age } of bursts) {
      // Round, and rounder.
      const size = 26 + 40 * ((age + alpha) / SWELLS_STEPS) ** 2
      const shaking = Math.sin(now * 2.4) * 3
      under
        .circle(x + shaking, y, size)
        .fill("#c054c8")
        .stroke({ color: INK, width: 6 })
      under.circle(x + shaking - size * 0.3, y - size * 0.3, size * 0.25)
      under.fill("#ffc8f6")
      drawStalk(over, x + shaking, y - size, 0)
    }
  },
})

/** White with flour all over its back. */
export const createBakersDozen = (): TrickView => ({
  draw(moment) {
    const { run, now, over } = moment
    const { dusty } = dustOf(run)
    each(moment, (foe, x, y) => {
      if ((dusty[foe.id] ?? -1) < run.step) return
      for (let i = 0; i < 5; i += 1) {
        // On its back, as its face says what it is up to.
        const aside = -foe.facing * foe.width * (0.02 + ((i * 0.29) % 0.44))
        const down = foe.height * (0.45 + ((i * 0.37) % 0.5))
        const size = 5 + ((i * 5 + foe.id) % 4) * 1.5
        over.circle(x + aside, y - down, size).fill("#fff6e0")
        over.stroke({ color: "#e8c890", width: 2 })
      }
      // And some of it trickles down.
      const part = (now / 26 + foe.id * 0.3) % 1
      over.circle(
        x - foe.facing * foe.width * 0.3,
        y - foe.height * 0.5 * (1 - part),
        4,
      )
      over.fill({ color: "#fff6e0", alpha: 1 - part })
    })
  },
})
