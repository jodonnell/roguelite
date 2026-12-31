import { INK } from "@/src/draw/look"
import { boilOf, BOILS_STEPS } from "@/src/sim/tricks/bought/boilingOver"
import { KNOCKS_AFTER, knocksOf } from "@/src/sim/tricks/bought/doorKnocker"
import { songOf } from "@/src/sim/tricks/bought/evensong"
import { breathOf } from "@/src/sim/tricks/bought/heldBreath"
import { inkOf } from "@/src/sim/tricks/bought/inkFingers"
import { pagesLeft, pagesOf } from "@/src/sim/tricks/bought/readAloud"
import type { TrickView } from "./look"

/*
 * What is on the hero while an upgrade is at work, so that one sees it.
 */

/** The hours of a clock that has stopped go out one by one, back to front. */
const HOURS = 12
const DIAL = 172
/** For so many steps it holds at most. */
const LONGEST = 100

/** All stands still around a dial, for as long as it has hours. The next blow glows. */
export const createHeldBreath = (): TrickView => ({
  draw({ run, now, spots: { hand, tip }, over, under, x, y }) {
    const { held, meant } = breathOf(run)
    if (now < held) {
      const left = Math.ceil(((held - now) / LONGEST) * HOURS)
      for (let i = 0; i < Math.min(HOURS, left); i += 1) {
        const turn = -Math.PI / 2 - (i / HOURS) * Math.PI * 2
        const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
        const wide = i % 3 === 0 ? 11 : 7
        const points = [
          [DIAL - 16, -wide * 0.6],
          [DIAL + 16, -wide],
          [DIAL + 16, wide],
          [DIAL - 16, wide * 0.6],
        ].flatMap(([far, aside]) => [
          x + cos * far - sin * aside,
          y - 62 + sin * far + cos * aside,
        ])
        under.poly(points).fill(i % 3 === 0 ? "#e8fffc" : "#8ae0de")
        under.stroke({ color: INK, width: 5, join: "round" })
      }
    }
    if (now >= meant) return
    const [dx, dy] = [tip.x - hand.x, tip.y - hand.y]
    under.moveTo(hand.x + dx * 0.2, hand.y + dy * 0.2).lineTo(tip.x, tip.y)
    under.stroke({ color: "#a8f0ee", width: 26, alpha: 0.55, cap: "round" })
    const size = 17 + Math.sin(now * 0.4) * 5
    over.star(tip.x, tip.y, 4, size, size * 0.24, now * 0.03).fill("#e8fffc")
  },
})

/** It is wet, and drips from the fingers. */
export const createInkFingers = (): TrickView => ({
  draw({ run, now, spots: { hand }, over }) {
    const left = inkOf(run).until - now
    if (left <= 0) return
    const size = 9 + Math.min(3, left / 60)
    over.circle(hand.x, hand.y, size).fill("#7a3ff0")
    over.stroke({ color: INK, width: 4 })
    over.circle(hand.x - 3, hand.y - 3, 2.6).fill("#d8c4ff")
    for (const i of [0, 1]) {
      const part = (now / 34 + i * 0.5) % 1
      over.circle(hand.x + i * 7 - 3, hand.y + 8 + part * 46, 5 * (1 - part))
      over.fill("#7a3ff0")
    }
  },
})

/** Steam comes out from under the hat, on both sides, and hearts of fire don't. */
export const createBoilingOver = (): TrickView => ({
  draw({ run, now, spots: { crown }, over, under, x, y }) {
    const left = boilOf(run).until - now
    if (left <= 0) return
    // A ring of heat that runs down with the time that is left.
    const part = left / BOILS_STEPS
    under.moveTo(x, y - 62 - 74)
    under.arc(x, y - 62, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part)
    under.stroke({ color: "#ffb84a", width: 9, cap: "round" })
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        const far = (now / 22 + i / 3) % 1
        const size = 5 + far * 14
        const at = {
          x: crown.x + side * (18 + far * 52),
          y: crown.y + 8 - far * 34,
        }
        over.circle(at.x, at.y, size)
        over.fill({ color: "#fff8ec", alpha: 0.9 * (1 - far) })
      }
    }
  },
})

/** A small bell at the blade for each blow that still rings. */
export const createEvensong = (): TrickView => ({
  draw({ run, now, spots: { hand, tip }, over }) {
    const { left } = songOf(run)
    for (let i = 0; i < left; i += 1) {
      const along = 0.3 + (i / Math.max(1, left)) * 0.7
      const at = {
        x: hand.x + (tip.x - hand.x) * along,
        y: hand.y + (tip.y - hand.y) * along + 13,
      }
      const swing = Math.sin(now * 0.3 + i) * 3
      over
        .poly([
          at.x - 3,
          at.y - 8,
          at.x + 3,
          at.y - 8,
          at.x + 6 + swing,
          at.y + 5,
          at.x + 9 + swing,
          at.y + 8,
          at.x - 9 + swing,
          at.y + 8,
          at.x - 6 + swing,
          at.y + 5,
        ])
        .fill("#ffd45a")
        .stroke({ color: INK, width: 3.5, join: "round" })
    }
  },
})

/** Pages that have been read hang in the air. All of them glow if the next one counts. */
export const createReadAloud = (): TrickView => ({
  draw({ run, now, x, y, under }, level) {
    const { casts, answers } = pagesOf(run)
    const isNext = pagesLeft(casts, level) === 1 && level < 3
    const count = answers === null ? casts : 3
    for (let i = 0; i < count; i += 1) {
      const turn = now * 0.03 + (i / count) * Math.PI * 2
      const at = {
        x: x + Math.cos(turn) * 66,
        y: y - 78 + Math.sin(turn * 1.3) * 26,
      }
      const wide = 13 * Math.cos(turn * 0.7)
      under
        .poly([
          at.x - wide,
          at.y - 17,
          at.x + wide,
          at.y - 14,
          at.x + wide,
          at.y + 17,
          at.x - wide,
          at.y + 14,
        ])
        .fill(isNext || answers !== null ? "#ffe08a" : "#fff8e4")
        .stroke({ color: INK, width: 4, join: "round" })
    }
  },
})

/** Where a door has burst, a knocker still hangs, and swings back to knock. */
export const createDoorKnocker = (): TrickView => ({
  draw({ run, alpha, over }) {
    for (const { x, y, left } of knocksOf(run).knocks) {
      const part = (left - alpha) / KNOCKS_AFTER
      if (part > 1) continue
      const raised = Math.sin(Math.min(1, part * 1.25) * Math.PI) * 1.1
      const at = { x, y: y - 96 }
      over
        .circle(at.x, at.y, 15)
        .fill("#ffcf5a")
        .stroke({ color: INK, width: 5 })
      const ring = {
        x: at.x + Math.sin(raised) * 40,
        y: at.y + Math.cos(raised) * 40,
      }
      over.circle(ring.x, ring.y, 26).stroke({ color: INK, width: 19 })
      over.circle(ring.x, ring.y, 26).stroke({ color: "#ffb93a", width: 10 })
    }
  },
})
