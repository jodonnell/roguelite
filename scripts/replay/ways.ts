import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import type { Pen, Watcher } from "./story"
import { placeOf, seconds, secondsIn, times } from "./words"

/*
 * How the hero got about: where it stood, walked to and fro, jumped in vain or fell, and
 * which keys it pressed for nothing.
 */

const STILL = secondsIn(4)
const LONG_STILL = secondsIn(12)
/** In peace, nothing new for so long is a search. */
const SEARCHING = secondsIn(14)
/** What counts as the same place, in cells. */
const SPOT = 4
/** So many jumps from one place that lead nowhere are tries. */
const MANY_JUMPS = 4
const FAR_DOWN = 5 * CELL
const MANY_PRESSES = 4
/** So long a press may wait for its turn. */
const ANSWERED_WITHIN = 14

type Key = "jump" | "attack" | "dash" | "spell" | "conjure" | "up"
const KEYS: readonly Key[] = [
  "jump",
  "attack",
  "dash",
  "spell",
  "conjure",
  "up",
]
const ANSWERS: Readonly<Record<Key, readonly string[]>> = {
  jump: ["jump", "airJump", "bounce"],
  attack: ["swing", "slam", "serve", "craft", "charged", "toll", "knack"],
  dash: ["dash", "knack", "upgrade"],
  spell: ["knack", "cast"],
  conjure: ["spell"],
  // It takes something up, opens something, or asks somebody.
  up: [
    "swing",
    "serve",
    "craft",
    "furniture",
    "lordDoor",
    "folk",
    "browse",
    "cards",
    "jump",
  ],
}

/** All that a press may change, if nothing is told of it. */
const stateOf = ({ hero, spell, folk, finds, hidden, homeward, at }: Run) =>
  [
    hero.move,
    hero.swings,
    hero.spellRest > 0,
    spell?.name,
    !!folk.talk,
    !!finds.offer,
    !!hidden.going,
    !!homeward.ride,
    at,
  ].join()

const STRUCK: ReadonlySet<string> = new Set([
  "propHit",
  "foeHit",
  "coin",
  "cake",
])

type Press = { key: Key; step: number; state: string }
type Tries = { x: number; y: number; from: number; to: number; count: number }

const isAsked = ({ finds, folk }: Run) => !!finds.offer || !!folk.talk

export const watchWays = (pen: Pen): Watcher => {
  let held: Input | null = null
  let room = ""
  let stillFrom: number | null = null
  let presses: Press[] = []
  /** Where it has left the ground, and whether that was by a jump. */
  let off: {
    x: number
    y: number
    isJump: boolean
    isHurt: boolean
    /** It has hit something on its way, so it didn't jump in vain. */
    isBusy: boolean
  } | null = null
  let last = { x: 0, y: 0 }
  let tries: Tries | null = null
  /** Where it fell from, each time. */
  let falls: { x: number; y: number }[] = []
  /** The parts of the room that it has been in, and since when there was no new one. */
  let known = new Set<string>()
  let sinceNew = 0
  let turns = 0
  let way = 0
  let gold = 0

  const isPeaceful = (run: Run) =>
    !run.rooms[run.at].foes.some((foe) => !foe.isAsleep && isInSight(foe, run))

  const endTries = (hasGotUp: boolean) => {
    if (tries && tries.count >= MANY_JUMPS) {
      const { count, from, x, y } = tries
      const text =
        `jumped ${times(count, "time")} from about ${placeOf({ x, y })} and came down there again, ` +
        `for ${seconds(tries.to - from)}; then ${hasGotUp ? "got up" : "let it be"}`
      pen.tell(from, text)
      pen.mark(from, "missed jumps", 2.5 + count / 3, `Missed a jump: ${text}`)
    }
    tries = null
  }
  const endStill = (run: Run, step: number) => {
    if (stillFrom === null) return
    const long = step - stillFrom
    if (long >= STILL) {
      const isFight = !isPeaceful(run)
      const text = `stood still for ${seconds(long)} at ${placeOf(run.hero)}${isFight ? ", with foes in sight" : ""}`
      pen.tell(stillFrom, text)
      if (long >= LONG_STILL) {
        const worth = 2 + Math.min(3, long / secondsIn(20))
        pen.mark(stillFrom, "still", worth, text)
      }
    }
    stillFrom = null
  }
  const endSearch = (step: number) => {
    const long = step - sinceNew
    if (long >= SEARCHING) {
      const text =
        `for ${seconds(long)} there was nobody to fight and nothing new` +
        (turns >= 3
          ? `, and it walked to and fro (${times(turns, "turn")})`
          : "")
      pen.tell(sinceNew, text)
      const worth = 2.5 + Math.min(4, long / secondsIn(15))
      pen.mark(sinceNew, "searching", worth, `Perhaps lost: ${text}`)
    }
    sinceNew = step
    turns = 0
  }
  const comeIn = (run: Run, step: number) => {
    endTries(false)
    endSearch(step)
    known = new Set()
    falls = []
    off = null
    presses = []
    gold = run.gold
  }

  const land = (run: Run, step: number) => {
    const { hero } = run
    const from = off
    off = null
    if (!from) return
    const rise = from.y - hero.y
    // Whoever walks off an edge or holds down means to.
    if (-rise > FAR_DOWN && !held?.down && (from.isJump || from.isHurt)) {
      const cells = Math.round(-rise / CELL)
      pen.tell(
        step,
        `fell ${cells} cells down to ${placeOf(hero)}${from.isHurt ? ", thrown by a hit" : ""}`,
      )
      falls.push(from)
      const alike = falls.filter(
        ({ x, y }) =>
          Math.abs(x - from.x) < 2 * SPOT * CELL &&
          Math.abs(y - from.y) < SPOT * CELL,
      ).length
      if (alike >= 2) {
        const text = `Fell ${cells} cells down again from about ${placeOf(from)}, ${times(alike, "time")} by now`
        pen.mark(step, "falls", 2.5 + alike, text)
      }
    }
    if (!from.isJump || from.isHurt || from.isBusy || !isPeaceful(run)) return
    const isSameSpot =
      tries &&
      Math.abs(tries.x - from.x) < SPOT * CELL &&
      Math.abs(tries.y - from.y) < CELL
    if (rise > CELL / 2) endTries(!!isSameSpot)
    else if (Math.abs(hero.x - from.x) > SPOT * CELL) endTries(false)
    else if (tries && isSameSpot) {
      tries.count += 1
      tries.to = step
    } else {
      endTries(false)
      tries = { x: from.x, y: from.y, from: step, to: step, count: 1 }
    }
  }

  const judge = (run: Run, step: number) => {
    const types = new Set<string>(run.events.map(({ type }) => type))
    const state = stateOf(run)
    presses = presses.filter((press) => {
      const isAnswered =
        press.state !== state ||
        ANSWERS[press.key].some((one) => types.has(one))
      if (isAnswered) return false
      if (step - press.step < ANSWERED_WITHIN) return true
      const { useless } = pen.visit()
      const count = (useless.get(press.key) ?? 0) + 1
      useless.set(press.key, count)
      if (count === MANY_PRESSES * 2) {
        const why =
          press.key === "conjure" && !run.spell ? ", and it has no spell" : ""
        const text = `Pressed the key for "${press.key}" again and again, and nothing came of it${why}`
        pen.mark(press.step, "useless keys", 3, text)
      }
      return false
    })
  }

  return {
    before({ run, step, next }) {
      const now = next()?.held
      if (!now) return
      const { hero } = run
      const here = `${run.part} ${run.at}`
      if (here !== room) {
        room = here
        comeIn(run, step)
      }
      const isBusy =
        isAsked(run) ||
        run.ending !== null ||
        run.passing !== null ||
        !!run.homeward.ride
      const isAnyHeld = Object.values(now).some(Boolean)
      if (isAnyHeld || isBusy) endStill(run, step)
      else stillFrom ??= step
      const canAct = !isBusy && hero.move !== "hurt" && run.freeze === 0
      for (const key of KEYS) {
        if (!canAct || !now[key] || held?.[key]) continue
        // Together with down it is another thing, and up with a blow aims it.
        if (key === "jump" && now.down) continue
        if (key === "up" && !hero.isGrounded) continue
        presses.push({ key, step, state: stateOf(run) })
      }
      held = now
      last = { x: hero.x, y: hero.y }
    },
    after(run, step) {
      const { hero } = run
      if (`${run.part} ${run.at}` !== room) return
      if (isAsked(run)) sinceNew = step
      judge(run, step)
      const hasJumped = run.events.some(({ type }) => type === "jump")
      if (off && hero.move === "hurt") off.isHurt = true
      const hasHit = run.events.some(({ type }) => STRUCK.has(type))
      if (off && hasHit) off.isBusy = true
      if (!hero.isGrounded) {
        off ??= {
          ...last,
          isJump: hasJumped,
          isHurt: hero.move === "hurt",
          isBusy: false,
        }
      } else if (off) land(run, step)

      const spot = `${Math.floor(hero.x / CELL / SPOT)} ${Math.floor(hero.y / CELL / SPOT)}`
      const isNew = !known.has(spot) || run.gold !== gold || !isPeaceful(run)
      const isOver = run.ending !== null || run.passing !== null
      known.add(spot)
      gold = run.gold
      if (
        isNew ||
        isOver ||
        run.events.some(({ type }) => type === "propHit")
      ) {
        endSearch(step)
      }
      const going = Math.sign(hero.vx)
      if (going && going !== way) {
        way = going
        turns += 1
      }
    },
    end(run, step) {
      endTries(false)
      endSearch(step)
      endStill(run, step)
    },
  }
}
