import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foeById,
  foesInSight,
  isSteady,
  type Spell,
  stun,
  targetOf,
  tell,
} from "./spell"

/** How far the first may be, and how far each from the last. */
const REACH = 720
const FROM_THERE = 560
const MOST = 5
const SPEED = 30
const SIZE = 30
const LASTS = 420
/** What the needle takes, in plain blows. */
const PRICK = 0.5
/** The part of a hurt that all others feel, or the shadow, if there is only one. */
const FELT = 0.5
const FELT_ALONE = 0.35
/** Less than this isn't felt. */
const LEAST_FELT = 0.5
/** One that goes up as fast as this was flung. */
const FLUNG = -15

/** Where the needle goes next: to the nearest that isn't on the thread yet. */
const nextFor = (run: Run, needle: Conjured): Foe | undefined =>
  needle.struck.length < MOST
    ? foesInSight(run, needle, FROM_THERE).find(
        ({ id }) => !needle.struck.includes(id),
      )
    : undefined

const sew = (run: Run, needle: Conjured): boolean => {
  const foe = foeById(run, needle.foe)
  if (!foe) {
    const next = nextFor(run, needle)
    if (next) {
      needle.foe = next.id
      return true
    }
    if (needle.struck.length === 0) return false
    become(needle, "sewn")
    needle.healths = needle.struck.map((id) => foeById(run, id)?.health ?? 0)
    tell(run, needle, "came")
    return true
  }
  const x = foe.x - needle.x
  const y = foe.y - foe.height / 2 - (needle.y - SIZE / 2)
  const far = Math.hypot(x, y)
  needle.way = Math.atan2(y, x)
  const part = Math.min(1, SPEED / Math.max(1, far))
  needle.x += x * part
  needle.y += y * part
  if (part < 1) return true
  needle.struck.push(foe.id)
  tell(run, needle, "worked")
  const how = { isLight: true }
  hurtFoe(run, foe, needle.might * PRICK, awayFrom(0, x), how)
  needle.foe = nextFor(run, needle)?.id ?? null
  return true
}

const threadOf = ({ conjured }: Run) =>
  conjured.find(({ look }) => look === "sewn")

const onThread = (run: Run, { struck }: Conjured) =>
  struck.flatMap((id) => foeById(run, id) ?? [])

/** Those who are sewn to a foe. Whatever carries that off carries them off too. */
export const matesOf = (run: Run, foe: Foe): readonly Foe[] => {
  const thread = threadOf(run)
  if (!thread?.struck.includes(foe.id)) return []
  return onThread(run, thread).filter((other) => other !== foe)
}

/** Passes on what each of them has lost since the last step. */
const passOn = (run: Run, thread: Conjured) => {
  const { struck, healths = [] } = thread
  const lost = struck.map(
    (id, i) => healths[i] - Math.max(0, foeById(run, id)?.health ?? 0),
  )
  const all = lost.reduce((sum, one) => sum + Math.max(0, one), 0)
  const isAlone = struck.length === 1
  struck.forEach((id, i) => {
    const foe = foeById(run, id)
    const felt = isAlone
      ? all * FELT_ALONE
      : (all - Math.max(0, lost[i])) * FELT
    if (!foe || felt < LEAST_FELT) return
    const { freeze } = run
    hurtFoe(run, foe, felt, foe.facing, { isLight: true })
    run.freeze = freeze
  })
  thread.healths = struck.map((id) =>
    Math.max(0, foeById(run, id)?.health ?? 0),
  )
}

/** What holds or flings one of them does so to all. */
const goAlong = (run: Run, thread: Conjured) => {
  const all = onThread(run, thread)
  const held = Math.max(0, ...all.map(({ heldSteps }) => heldSteps))
  const flung = all.find(
    (foe) => foe.vy < FLUNG && foe.stunSteps > 0 && !isSteady(foe),
  )
  for (const foe of all) {
    if (isSteady(foe)) continue
    foe.heldSteps = Math.max(foe.heldSteps, held)
    if (!flung || foe === flung || !foe.isGrounded) continue
    foe.vy = flung.vy
    stun(foe, flung.stunSteps)
  }
}

export const stitchInTime: Spell = {
  name: "A Stitch in Time",
  blurb: "Sew foes together. What happens to one happens to all.",
  cost: 160,
  cast(run) {
    const foe = targetOf(run, REACH)
    if (!foe) return false
    run.conjured = run.conjured.filter(({ spell }) => spell !== "stitchInTime")
    const { x, y, height } = run.hero
    conjure(run, {
      spell: "stitchInTime",
      look: "needle",
      foe: foe.id,
      x,
      y: y - height / 2 + SIZE / 2,
      width: SIZE,
      height: SIZE,
    })
    return true
  },
  step(run, thing) {
    if (thing.look === "needle") return sew(run, thing)
    passOn(run, thing)
    goAlong(run, thing)
    const isThere = onThread(run, thing).length > 0
    if (isThere && thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
