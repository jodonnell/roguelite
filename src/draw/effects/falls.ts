import { champions } from "@/src/sim/champions"
import { isWon } from "@/src/sim/room"
import { kindOf } from "@/src/sim/stepFoes"
import { lastBlow } from "../foes/breaks/lastBlow"
import { foeGlasses } from "../foes/index"
import { championGlasses } from "../champions"
import { mustBeSeen } from "../sparks/place"
import { openDoors } from "../sparks/doors"
import {
  burstBoss,
  isAsleep,
  isUnbroken,
  runsOn,
  showBossEnd,
} from "../moments/bossEnd"
import { sendComet } from "../moments/comet"
import { partings } from "./partings"
import { chance } from "../between"
import { chipsOf, roomForChips } from "./chips"
import { GOLD, WHITE, wayTo } from "./look"
import type { Finale, Shows, Tools } from "./show"

type At = Readonly<{ x: number; y: number }>

/** A room that is won shows its doors after the last blow was seen. */
const DOORS_AFTER = 40

/** After a champion fell, for the second ring, and for the words. */
const CROWN_AFTER = 7
const TOLD_AFTER = 22
/** Over the cards of all that it leaves, and off the title of the room. */
const TOLD_ABOVE = 530

/** A last blow that is harder than this is a feast. */
const FEAST = 0.5

/** Beyond this the window is out of sight, and nothing flies there. */
const WINDOW_WITHIN = 1500
const COMETS = 5
const FLIES_STEPS = 17

/** What was kept from the window goes back to it, and there it gets light. */
const sendHome = (from: At, colors: readonly string[], tools: Tools) => {
  const to = tools.window()
  if (!to || Math.hypot(to.x - from.x, to.y - from.y) > WINDOW_WITHIN) return
  for (let i = 0; i < COMETS; i += 1) {
    sendComet(tools, {
      from,
      to: { x: to.x + (i - 2) * 34, y: to.y + chance(-50, 50) },
      steps: FLIES_STEPS,
      wait: i,
      color: colors[i % colors.length],
      size: 1,
      bend: (i - (COMETS - 1) / 2) * 90,
    })
  }
}

/** Foes that fall, and what follows if it was the last one. */
export const falls = {
  foeFell({ x, y, kind, direction }, tools, run) {
    const { burst, crack, ring, glow, beams, glint } = tools
    const { after } = tools
    const colors = foeGlasses[kind].splinters
    const at = { x, y }
    if (kindOf(kind).isBoss) {
      const how = { colors, direction }
      if (isAsleep(kind)) {
        glow(at, 420, colors[0], 40)
        ring(at, 260, [...colors, WHITE], 34)
        burst(at, { count: 14, colors, vy: -2, speed: 5, size: 20, life: 70 })
        return
      }
      // One of a pair is out of the way of the other at once.
      if (isWon(run.rooms[run.at]) && !isUnbroken(kind) && !runsOn(kind))
        showBossEnd(at, how, tools)
      else burstBoss(at, how, tools)
      return
    }
    const isLast = isWon(run.rooms[run.at])
    const { width, height } = kindOf(kind)
    const large = Math.min(1.5, 0.6 + (width + height) / 300)
    const force = lastBlow(run.events, at)
    // The mark of the blow says it better than a star, if it was a blow.
    const isStruck = run.events.some(
      (event) => event.type === "foeHit" && event.x === x && event.y === y,
    )
    if (isLast || !isStruck) {
      crack(at, {
        way: wayTo(direction),
        reach: (140 + force * 90) * large,
        colors: [WHITE, ...colors],
        count: 11,
        life: 15,
        // Those who still fight are seen before it, and so is the mark.
        isBehind: true,
      })
    }
    glow(at, 210 * large, colors[0], 18)
    const chips = chipsOf(kind, colors)
    const free = roomForChips(at, run.rooms[run.at].foes)
    burst(at, {
      bit: chips.bit,
      gravity: chips.gravity,
      drag: chips.drag,
      // Its own pieces are what is to be seen, so these are few.
      count: Math.round((5 + force * 12) * chips.many * free),
      inFront: isLast ? 14 : 4 * free,
      colors: chips.colors,
      vx: direction * 9,
      vy: -8,
      speed: 11,
      size: 34 * large * chips.size,
      spread: height / 4,
      life: 38 * free ** 0.5,
      headStart: 2,
    })
    partings[kind]?.(at, tools)
    // Of many that fall at once, one is a feast, or all of it is only white.
    const isFirst = run.events.find(({ type }) => type === "foeFell")?.x === x
    if (force > FEAST && isFirst) {
      beams(at, 300 * large, [...colors, ...GOLD], 24)
    }
    // A ring is for danger and for what is done: its pieces say that it fell.
    if (!isLast) return
    // The last blow of a room: all of it is about to light up from here.
    ring(at, 330, [...GOLD, ...colors, WHITE], 30)
    beams(at, 430, GOLD, 38)
    burst(at, { count: 10, colors: GOLD, vy: -9, speed: 12, headStart: 2 })
    sendHome(at, [...colors, ...GOLD], tools)
    after(DOORS_AFTER, () => {
      for (const { left, right, top, bottom } of openDoors(run)) {
        const door = { x: (left + right) / 2, y: (top + bottom) / 2 }
        glow(door, 190, GOLD[0], 40)
        for (let i = 0; i < 4; i += 1) {
          after(i * 5, () =>
            glint({ x: chance(left, right), y: chance(top, bottom) }, 1.2),
          )
        }
      }
    })
  },
  crownFell(event, tools, run) {
    const { burst, ring, glow, beams, say, shakeBy, after } = tools
    const { corner, crowns } = tools
    const { x, y } = event
    const { name, isTwo } = champions[event.kind] ?? {}
    const colors = championGlasses[event.kind]?.splinters ?? GOLD
    crowns.throwUp(event, run.hero.x < x ? 1 : -1)
    after(CROWN_AFTER, () => ring(event, 460, [...colors, ...GOLD], 34))
    glow(event, 460, GOLD[0], 28)
    beams(event, 430, GOLD, 44)
    burst(event, {
      count: 28,
      colors: [...colors, ...GOLD],
      vy: -9,
      speed: 17,
      size: 38,
      life: 54,
      headStart: 2,
      inFront: 6,
    })
    if (name) {
      // The blow is over by then, and its number out of the way.
      after(TOLD_AFTER, () =>
        say(
          `${name} ${isTwo ? "are" : "is"} no more`,
          { x, y: Math.max(corner().y + 200, y - TOLD_ABOVE) },
          { color: "#ffe08a", size: 0.85, busy: mustBeSeen(run) },
        ),
      )
    }
    shakeBy(28)
  },
} satisfies Partial<Shows>

/** What is left of the boss bursts again and again, here and there. */
export const goOn = (
  { at, colors, steps }: Finale,
  { ring, glow, burst, shakeBy }: Tools,
) => {
  if (steps % 9 !== 0) return
  const from = { x: at.x + chance(-150, 150), y: at.y + chance(-110, 60) }
  ring(from, chance(90, 210), GOLD)
  glow(from, 260, GOLD[(steps / 9) % GOLD.length])
  burst(from, { count: 12, inFront: 2, colors, vy: -7, speed: 15, size: 42 })
  shakeBy(16)
}
