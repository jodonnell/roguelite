import { type Box, boxOf, holdStill, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import type { Foe } from "./foe"
import type { Attack } from "./hundredwightAttacks"
import { antic, hurtHimself, sit, throwUp } from "./hundredwightFlights"
import { heftOf, himIn, scalesIn, setHeft } from "./hundredwightHeft"

/*
 * The first idea of the Hundredwight: he has taken up bowling. His ring rolls to the
 * wall and back to him, while he goes on with all else that he knows. It can be jumped,
 * and whoever strikes it sends it home too fast for him.
 */

const HOOP_SIZE = 92
const HOOP_DAMAGE = 34
const HOOP_SPEED = 8.5
/** Struck, it goes home so fast. */
const BACK_SPEED = 19
/** What it does to him then, and how high it lifts him off his feet. */
const BACK_HURTS = 34
const TRIPS_HEIGHT = 110
const LETS_GO_STEPS = 12
/** It never rolls for longer than this, whatever he is up to. */
const LONGEST = 900

export const hoopIn = ({ shots }: Run): Shot | undefined =>
  shots.find(({ look }) => look === "hoop")

/** Without his ring he can neither swing it nor bowl. */
export const noteRing = (foe: Foe, run: Run) => {
  const isBare = !!hoopIn(run)
  if (!!heftOf(foe).isBare !== isBare) setHeft(foe, { isBare })
}

export const bowl: Attack = {
  windupSteps: 40,
  restSteps: 16,
  strike(foe, run) {
    sit(foe, run)
    if (foe.moodSteps === 1 && !hoopIn(run)) {
      launch(run, {
        look: "hoop",
        size: HOOP_SIZE,
        damage: HOOP_DAMAGE,
        gravity: 0,
        x: foe.x + (foe.facing * (foe.width + HOOP_SIZE)) / 2,
        y: scalesIn(run)?.homeY ?? foe.homeY,
        vx: foe.facing * HOOP_SPEED,
        vy: 0,
      })
      setHeft(foe, { isBare: true })
      antic(foe, run, "bowls")
    }
    return foe.moodSteps >= LETS_GO_STEPS
  },
}

const goHome = (run: Run, shot: Shot) => {
  run.shots = run.shots.filter((other) => other !== shot)
}

/** All of him that it can roll into. */
const legsOf = ({ x, y, width }: Foe): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - 2 * CELL,
  bottom: y,
})

export const stepHoop = (run: Run, shot: Shot) => {
  holdStill(shot)
  const him = himIn(run)
  if (!him || shot.age > LONGEST) {
    burst(run, shot)
    return
  }
  const pace = shot.isFriendly ? 1 : run.help.pace
  shot.age += pace
  shot.x += shot.vx * pace
  const front = shot.x + (Math.sign(shot.vx) * shot.width) / 2
  if (isStoneAt(run.rooms[run.at].grid, front, shot.y - CELL / 2)) {
    shot.vx = -shot.vx
    run.events.push({ type: "bounced", x: front, y: shot.y - CELL })
  }
  const isHome = !heftOf(him).isUp && overlaps(legsOf(him), boxOf(shot))
  if (shot.isFriendly) {
    if (!overlaps(boxOf(him), boxOf(shot))) return
    goHome(run, shot)
    hurtHimself(him, run, BACK_HURTS)
    if (himIn(run) && him.safeSteps === 0)
      throwUp(him, run, TRIPS_HEIGHT, "trips")
    return
  }
  if (overlaps(boxOf(run.hero), boxOf(shot))) {
    hurtHero(run, shot.damage, shot.wasX, { shot })
  }
  // He has to be on his feet to take it.
  const isOnFeet = him.attack !== "over" && him.attack !== "thrown"
  if (!isHome || !isOnFeet) return
  goHome(run, shot)
  antic(him, run, "has his ring")
}

/** Somebody has struck it. */
export const knockHoop = (run: Run, shot: Shot) => {
  const him = himIn(run)
  const way = him && him.x < shot.x ? -1 : 1
  Object.assign(shot, { isFriendly: true, age: 0, vx: way * BACK_SPEED })
}
