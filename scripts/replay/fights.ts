import type { Foe, Mood } from "@/src/sim/foes/foe"
import type { Feller } from "@/src/sim/feller"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Pen, Watcher } from "./story"
import { clock, seconds, secondsIn, times } from "./words"

/* Who was hit by what, and whether that was fair. */

/** What is known of a foe's attack while it goes on. */
type Attack = {
  mood: Mood
  name: string
  kind: string
  /** When it began to wind up, and whether the hero could see that. */
  since: number
  wasSeen: boolean
  /** Its strike came near the hero, and has hit it. */
  isNear: boolean
  hasHit: boolean
}

const NEAR = 7 * CELL
const REACH = 4.5 * CELL
/** A swing that has met nobody after so long has missed. */
const SWING_LASTS = 24
/** A hit so soon after coming in, or after the last one, is hard to answer. */
const JUST_IN = secondsIn(1.2)
const CHAINED = secondsIn(2.5)
const MANY_HURTS = 3
/** Less warning than this is less than people need to see and to act. */
const SHORT_WARNING = 18
const NARROW = 0.2

const nameOf = (foe: Pick<Foe, "kind" | "attack">) =>
  foe.attack ? `${foe.kind} "${foe.attack}"` : foe.kind
const far = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y)

const nameOfFeller = (by: Feller | null | undefined): string => {
  if (!by) return "something"
  return by.type === "spikes" ? "spikes" : `${by.kind}`
}

export const watchFights = (pen: Pen): Watcher => {
  const attacks = new Map<number, Attack>()
  let at: Run["rooms"] | null = null
  let room = -1
  let cameIn = 0
  let lastHurt = -Infinity
  let firstHurt = 0
  let hurtsInRow = 0
  let swing: { step: number; isNearFoe: boolean; hasHit: boolean } | null = null
  let felled: number[] = []
  let doing = ""
  let health = 0
  /** The fight with a lord, from when it was first hit. */
  let lord: { kind: string; since: number; health: number } | null = null

  const threat = (name: string) => {
    const { threats } = pen.story
    const now = threats.get(name) ?? { came: 0, hit: 0, lost: 0 }
    threats.set(name, now)
    return now
  }
  const endSwing = () => {
    if (swing && swing.isNearFoe && !swing.hasHit) pen.visit().misses += 1
    swing = null
  }

  const watchAttacks = (run: Run, step: number) => {
    const { foes } = run.rooms[run.at]
    for (const foe of foes) {
      const before = attacks.get(foe.id)
      if (before?.mood === foe.mood && before.name === nameOf(foe)) {
        if (foe.mood === "strike") before.isNear ||= far(foe, run.hero) < NEAR
        if (foe.mood === "windup") before.wasSeen ||= isInSight(foe, run)
        continue
      }
      if (before?.mood === "strike" && before.isNear) {
        const all = threat(before.name)
        all.came += 1
        if (!before.hasHit) pen.visit().dodged += 1
      }
      const isGoingOn = before?.mood === "windup" && foe.mood === "strike"
      attacks.set(foe.id, {
        mood: foe.mood,
        name: nameOf(foe),
        kind: foe.kind,
        since: isGoingOn ? before.since : step,
        wasSeen: isGoingOn ? before.wasSeen : isInSight(foe, run),
        isNear: foe.mood === "strike" && far(foe, run.hero) < NEAR,
        hasHit: false,
      })
    }
  }

  const hurt = (
    run: Run,
    step: number,
    event: Extract<GameEvent, { type: "heroHurt" }>,
  ) => {
    const visit = pen.visit()
    const { hero, stats } = run
    const foe = run.rooms[run.at].foes.find(({ id }) => id === event.foe)
    const attack = event.foe === undefined ? null : attacks.get(event.foe)
    const isTouch = !event.shot && attack?.mood !== "strike"
    const by = event.by?.type === "foe" && attack ? attack.name : null
    const kind = by ?? nameOfFeller(event.by)
    const how = event.shot
      ? `${kind}, with a thrown ${event.shot}`
      : attack && isTouch
        ? `${attack.kind}, by touching it (${attack.mood})`
        : kind
    const lost = Math.round(Math.min(event.damage, health))
    const all = threat(attack && isTouch ? `${attack.kind}, touched` : kind)
    all.hit += 1
    all.lost += lost
    if (attack && !isTouch) attack.hasHit = true
    visit.hurts += 1
    visit.lost += lost

    const sinceLast = step - lastHurt
    lastHurt = step
    hurtsInRow = sinceLast < CHAINED ? hurtsInRow + 1 : 1
    if (hurtsInRow === 1) firstHurt = step
    if (hurtsInRow === MANY_HURTS) {
      const text = `Hit ${times(MANY_HURTS, "time")} within ${seconds(step - firstHurt)}, and perhaps never got away`
      pen.mark(step, "chain", 5, text)
    }
    const warned = attack && !isTouch ? step - attack.since : null
    const remarks: string[] = []
    let unfair = 0
    if (step - cameIn < JUST_IN) {
      remarks.push(`${seconds(step - cameIn)} after coming in`)
      unfair += 3
    }
    if (attack && !isTouch && !attack.wasSeen) {
      remarks.push("it wound up out of sight")
      unfair += 4
    } else if (warned !== null && warned < SHORT_WARNING) {
      remarks.push(`only ${warned} steps of warning`)
      unfair += 3
    }
    if (hurtsInRow > 1) {
      remarks.push(`hit number ${hurtsInRow} in a row`)
      unfair += isTouch ? 0 : 1
    }
    const wasBehind = foe && Math.sign(foe.x - hero.x) !== hero.facing
    if (wasBehind && !isTouch) remarks.push("from behind")
    const left = `${Math.round(hero.health)} of ${Math.round(stats.health)} left`
    const text =
      `lost ${lost} to ${how}, while ${doing}` +
      (remarks.length > 0 ? `; ${remarks.join(", ")}` : "") +
      `; ${left}`
    pen.tell(step, text)
    const part = lost / stats.health
    if (run.ending === "fallen") {
      pen.mark(step, "end", 10, `Fell: ${text}`)
    } else if (unfair >= 3) {
      pen.mark(
        step,
        "unfair?",
        3 + unfair / 2 + part * 4,
        `Perhaps unfair: ${text}`,
      )
    } else if (part > 0.25) {
      pen.mark(step, "hard hit", 3 + part * 5, `A hard hit: ${text}`)
    }
  }

  const fell = (
    run: Run,
    step: number,
    event: Extract<GameEvent, { type: "foeFell" }>,
  ) => {
    const visit = pen.visit()
    visit.felled.push(event.kind)
    if (event.rank === "champion") {
      pen.tell(step, `felled the champion ${event.kind}`)
      pen.mark(step, "champion", 4, `Beat the champion ${event.kind}`)
    }
    if (kindOf(event.kind).isBoss) {
      const took = lord ? `, after ${clock(step - lord.since)}` : ""
      const lost = lord ? Math.round(lord.health - run.hero.health) : 0
      const text = `beat the lord ${event.kind}${took}, with ${Math.round(run.hero.health)} health left (${lost} less than before)`
      pen.tell(step, text)
      pen.mark(step, "lord", 8, text)
    }
    felled = [...felled.filter((one) => step - one < secondsIn(5)), step]
    if (felled.length >= 3 && step - lastHurt > secondsIn(6)) {
      const text = `felled ${felled.length} foes within ${Math.max(1, Math.ceil((step - felled[0]) / 60))} s, unhurt`
      pen.mark(step, "spree", 2 + felled.length / 2, text)
      pen.tell(step, text)
      felled = []
    }
  }

  return {
    before({ run, next }) {
      const { hero } = run
      health = hero.health
      const held = next()?.held
      const isStill = held && !held.left && !held.right && hero.isGrounded
      doing =
        hero.move === "swing"
          ? "swinging"
          : hero.move !== "free"
            ? {
                plunge: "plunging",
                dash: "dashing",
                hurt: "thrown back",
                knack: "using its knack",
              }[hero.move]
            : !hero.isGrounded
              ? "in the air"
              : isStill
                ? "standing"
                : "running"
    },
    after(run, step) {
      if (run.at !== room || run.rooms !== at) {
        room = run.at
        at = run.rooms
        cameIn = step
        attacks.clear()
        lord = null
      }
      const visit = pen.visit()
      // Hits of this step are judged by what was known before it.
      for (const event of run.events) {
        if (event.type === "heroHurt") hurt(run, step, event)
      }
      watchAttacks(run, step)
      for (const event of run.events) {
        switch (event.type) {
          case "swing":
            endSwing()
            visit.swings += 1
            swing = {
              step,
              hasHit: false,
              isNearFoe: run.rooms[run.at].foes.some(
                (foe) => far(foe, run.hero) < REACH,
              ),
            }
            break
          case "foeHit": {
            visit.hits += 1
            if (swing) swing.hasHit = true
            const boss = run.rooms[run.at].foes.find(
              ({ kind }) => kindOf(kind).isBoss,
            )
            if (boss && !lord) {
              const { kind } = boss
              lord = { kind, since: step, health: run.hero.health }
            }
            break
          }
          case "clang":
            visit.clangs += 1
            if (swing) swing.hasHit = true
            break
          case "propHit":
            if (swing) swing.hasHit = true
            break
          case "dash":
            visit.dashes += 1
            break
          case "foeFell":
            fell(run, step, event)
            break
          case "hatch":
            pen.tell(step, "got up again from its egg")
            pen.mark(step, "end", 7, "Fell, and got up again from its egg")
            break
          case "cleared": {
            visit.isWon = true
            const { hero, stats } = run
            const isNarrow = hero.health < stats.health * NARROW
            const left = `${Math.round(hero.health)} of ${Math.round(stats.health)} health`
            const took = clock(step - visit.from)
            pen.tell(
              step,
              `cleared the room in ${took}${visit.hurts === 0 ? ", unhurt" : ""}`,
            )
            if (isNarrow) {
              pen.mark(step, "narrow", 6, `Cleared the room with ${left}`)
            } else if (visit.hurts === 0 && visit.felled.length >= 4) {
              const text = `Cleared ${times(visit.felled.length, "foe")} unhurt, in ${took}`
              pen.mark(step, "clean", 3.5, text)
            }
            break
          }
        }
      }
      if (swing && step - swing.step > SWING_LASTS) endSwing()
    },
    end: endSwing,
  }
}
