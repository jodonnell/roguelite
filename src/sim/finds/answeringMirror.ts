import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Foe } from "@/src/sim/foes/foe"
import type { Shot } from "@/src/sim/shots"
import { returnShot, sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { canCut } from "@/src/sim/stepShots"
import { isHeavy } from "@/src/sim/tricks/around"
import type { Find } from "./find"
import {
  heroMiddle,
  hit,
  isRested,
  mightOf,
  putThing,
  rest,
  tell,
} from "./harm"

const BLOW = 2.5
const SHOT_BLOW = 2
/** A dash that a knack has made of it counts for so long. */
const KNACK_DASH = 14
/** Nobody gets the same attack back twice. */
export const MIRROR_LASTS = 26
/** Behind the attack, one has a moment to look round. */
const SAFE_STEPS = 18
const STUNS = 40

const isDashing = (run: Run) =>
  run.hero.move === "dash" || !isRested(run, "answeringMirror")

const isKnown = ({ finds }: Run, id: number) =>
  finds.things.some(({ find, foe }) => find === "answeringMirror" && foe === id)

/** Whether it is about to hit, or does. */
const isAttacking = ({ mood }: Foe) => mood === "windup" || mood === "strike"

const flash = (run: Run, foe: number | null) => {
  const place = heroMiddle(run)
  putThing(run, {
    find: "answeringMirror",
    ...place,
    foe,
    reach: 90,
    lasts: MIRROR_LASTS,
  })
  tell(run, "answeringMirror", place, 90)
}

const answer = (run: Run, foe: Foe): boolean => {
  if (isKnown(run, foe.id)) return true
  if (!isAttacking(foe)) return false
  flash(run, foe.id)
  hit(run, foe, mightOf(run) * BLOW, run.hero.x - run.hero.facing)
  if (!isHeavy(foe)) foe.stunSteps = Math.max(foe.stunSteps, STUNS)
  return true
}

const answerShot = (run: Run, shot: Shot): boolean => {
  const way = shot.vx > 0 ? -1 : 1
  // What can't be turned goes by.
  if (canCut(shot)) returnShot(run, shot, way)
  else if (!sendBack(run, shot, way)) return true
  shot.damage = Math.max(shot.damage, mightOf(run) * SHOT_BLOW)
  flash(run, null)
  return true
}

/** Sends an attack that a dash goes through back to whoever made it. */
const takes = (run: Run, { by }: Harm): boolean => {
  if (!isDashing(run) || typeof by !== "object") return false
  const isAnswered =
    "foe" in by
      ? answer(run, by.foe)
      : "shot" in by
        ? answerShot(run, by.shot)
        : false
  if (isAnswered) {
    run.hero.safeSteps = Math.max(run.hero.safeSteps, SAFE_STEPS)
  }
  return isAnswered
}

export const answeringMirror: Find = {
  name: "The Mirror That Answers Back",
  line: "Everybody gets the face that they came with.",
  does: "Dash through an attack to send it back.",
  more: "Works on shots, too.",
  theme: "thorns",
  on: {
    dash(run) {
      if (run.hero.move === "knack") rest(run, "answeringMirror", KNACK_DASH)
    },
  },
  takes,
}
