import {
  type PieceName,
  pieceNames,
  pieceOf,
  type SetName,
  setOf,
} from "@/src/sim/gear"
import { freshStats } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { spillGold } from "@/src/sim/loot"
import { alone, inRoom, put, type Scene } from "./stage"

/* Somebody in all of a set. */

/** Somebody with one thing on, who does a bit of everything among a few foes. */
const wearing = (piece: PieceName) => () =>
  inRoom({
    column: 28,
    skips: 10,
    steps: 260,
    stage(run) {
      alone(run)
      run.gear.worn = { [pieceOf(piece).slot]: { piece, tier: 2 } }
      run.stats = freshStats(run)
      const { hero, stats } = run
      Object.assign(hero, {
        health: stats.health * 0.8,
        airJumps: stats.airJumps,
        dashes: stats.dashes,
        moths: stats.moths,
      })
      for (const [i, away] of [2.5, 5.5, 8.5].entries()) {
        const foe = put(run, "candleback", { away, health: i === 0 ? 14 : 300 })
        foe.stunSteps = 400
      }
      spillGold(run, 8, hero.x - 420, hero.y - 40)
    },
    after(at, run) {
      if (at === 244) hurtHero(run, 8, run.hero.x + 50)
    },
    // Blows, then a few jumps, a dash through them all, and a plunge.
    press: (at) => ({
      attack: (at > 20 && at < 130 && at % 24 < 3) || at === 226,
      right: at > 100 && at < 116,
      jump: (at > 134 && at < 148) || (at > 158 && at < 172) || at > 208,
      dash: (at > 184 && at < 187) || (at > 197 && at < 200),
      down: at > 222 && at < 240,
    }),
  })

/** Somebody in all of a set, among foes that show what it does. */
const dressedFor = (set: SetName, hero: HeroName, hasLord = false) =>
  inRoom({
    hero,
    column: 28,
    skips: 40,
    steps: 190,
    stage(run) {
      alone(run)
      const own = pieceNames.filter((name) => setOf(name) === set)
      run.gear.worn = Object.fromEntries(
        own.map((piece) => [pieceOf(piece).slot, { piece, tier: 3 }]),
      )
      if (hasLord) {
        put(run, "eiderdowager", { away: 7, health: 900 })
        return
      }
      const isHigh = set === "kiteWeather"
      for (const [i, away] of [2, 5, 8, 11].entries()) {
        const up = isHigh ? 2 + i * 2 : 0
        const foe = put(run, "sloshpot", { away, health: 60, up })
        foe.stunSteps = 400
        // Up there each hangs still, until it is hit.
        if (isHigh) foe.heldSteps = 400
      }
    },
    press(at, run) {
      const isNear = run.rooms[run.at].foes.some(
        ({ x }) => Math.abs(x - run.hero.x) < 190,
      )
      if (set === "kiteWeather") {
        const { hero, stats } = run
        // It lets go of jump for a step, to press it again as soon as it can.
        const canRise = hero.airJumps > stats.airJumps && hero.vy > -4
        return {
          right: at > 20,
          jump: at > 24 && !(canRise && hero.held.jump),
          attack: !hero.isGrounded && isNear && at % 6 < 2,
        }
      }
      if (hasLord) {
        // It rolls at her from either side, as it may have come down behind her.
        const [lord] = run.rooms[run.at].foes
        const isLeft = lord.x < run.hero.x
        const dash = at % 60 >= 20 && at % 60 < 23
        return { dash, right: !isLeft, left: isLeft }
      }
      return {
        attack: at >= 20 && at < 23,
        right: at > 70 && at < 150,
        dash: (at >= 75 && at < 78) || (at >= 140 && at < 143),
      }
    },
  })

export const gearFilms: Readonly<Record<string, () => Scene>> = {
  ...Object.fromEntries(
    pieceNames.map((piece) => [`piece-${piece}`, wearing(piece)]),
  ),
  /** A row of foes, a blow, and then a ball. */
  skittles: () => dressedFor("skittleAlley", "bellguard"),
  rebound: () => dressedFor("skittleAlley", "foxglove", true),
  /** Up, a blow, and up again from that. */
  kite: () => dressedFor("kiteWeather", "foxglove"),
}
