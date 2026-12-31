import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { goTo, joins, otherOf, settle, type Turn } from "./duet"
import type { Foe } from "./foe"

/*
 * Another idea of Huffkin and Dame Treble's: she no longer drops her notes one by one,
 * but has them rain on the whole hall, and he has brought an umbrella. It is large
 * enough for two. So the hero has to go to him, and along with him as he walks off.
 */

/** Half of its width, and how high its rim and its tip are over the floor. */
export const UMBRELLA = { half: 190, rim: 196, tip: 292 }

const WINDUP_STEPS = 50
/** He is never farther from the hero than this as he opens it: everybody gets there. */
const NEAR = 540
/** And she is so far away from him. */
const ASIDE = 390
const HURRIES = 11
const PATIENCE = 130
/** He strolls off under it, and turns before the walls. */
const STROLL = 3.2
const TURNS_AT = 5.5 * CELL

/** So many showers fall, so soon after each other. */
const SHOWERS = 5
const SHOWERS_APART = 16
/** The first of them hangs there for so long, to be seen, and all others for as long as
 * keeps them apart. */
const FIRST_WAITS = 34
const LATER_WAITS = 28
const NOTE_SIZE = 44
/** No hero fits between two of them. */
const DROPS_APART = 98
const DROP_DAMAGE = 16
/** The last has come down by then. */
const LONGEST = 260

const isSung = ({ look, isFriendly }: Shot) => look === "quaver" && !isFriendly
const isRaining = ({ shots }: Run) => shots.some(isSung)

/** How high over the floor it is, so far from its stick. */
const canopyAt = (aside: number): number => {
  const { half, rim, tip } = UMBRELLA
  return tip - (tip - rim) * Math.min(1, (aside / half) ** 2)
}

const meet = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || !joins(other, "umbrella")) {
    foe.attack = "ready"
    return false
  }
  settle(foe)
  foe.vx = 0
  const him = foe.kind === "huffkin" ? foe : other
  const her = foe === him ? other : foe
  const isNear = Math.abs(him.x - run.hero.x) < NEAR
  const isAside = Math.abs(him.x - her.x) > ASIDE
  if (foe === him && !isNear) goTo(foe, run.hero.x, HURRIES)
  // She goes to where there is more room, and leaves him to it.
  if (foe === her && !isAside) {
    const way = him.x < (SCREEN_COLUMNS * CELL) / 2 ? 1 : -1
    goTo(foe, him.x + way * (ASIDE + CELL), HURRIES)
  }
  const isReady =
    other.mood === "windup" || (isNear && isAside) || foe.moodSteps > PATIENCE
  if (isReady) foe.vx = 0
  return isReady && foe.isGrounded
}

const shower = (run: Run, waits: number) => {
  const from = CELL + draw(run, DROPS_APART)
  const right = (SCREEN_COLUMNS - 1) * CELL
  for (let x = from; x < right; x += DROPS_APART) {
    launch(run, {
      look: "quaver",
      size: NOTE_SIZE,
      damage: DROP_DAMAGE,
      gravity: 0.9,
      x,
      y: CELL * 1.2 + NOTE_SIZE,
      vx: 0,
      vy: 0,
      waits: waits + draw(run, 6),
    })
  }
}

const isPartIn = (other: Foe | undefined) =>
  other?.attack === "umbrella" && other.mood !== "idle"

/** Hers of it. */
const HER_UMBRELLA: Turn = {
  windupSteps: WINDUP_STEPS,
  restSteps: 54,
  approach: meet,
  strike(foe, run) {
    settle(foe)
    foe.vx = 0
    const other = otherOf(foe, run)
    if (!other || !isPartIn(other)) return true
    const since = foe.moodSteps - 1
    const isDue = since % SHOWERS_APART === 0
    const nth = since / SHOWERS_APART
    if (isDue && nth < SHOWERS) {
      shower(run, nth === 0 ? FIRST_WAITS : LATER_WAITS)
    }
    // She holds her breath until all of it has come down.
    return nth >= SHOWERS && !isRaining(run)
  },
}

/** And his. Whatever comes down on it pings off. */
const HIS_UMBRELLA: Turn = {
  windupSteps: WINDUP_STEPS,
  // It takes him long to fold it up again.
  restSteps: 80,
  approach: meet,
  windup(foe, run) {
    settle(foe)
    // He would rather be alone under it, and most of all without her.
    const other = otherOf(foe, run)
    if (foe.moodSteps === 1 && other) foe.facing = other.x > foe.x ? -1 : 1
  },
  strike(foe, run) {
    settle(foe)
    const right = SCREEN_COLUMNS * CELL - TURNS_AT
    if (foe.x < TURNS_AT) foe.facing = 1
    if (foe.x > right) foe.facing = -1
    foe.vx = foe.facing * STROLL
    // All that would fall on it is seen to end there.
    for (const shot of run.shots.filter(isSung)) {
      const aside = Math.abs(shot.x - foe.x)
      const isOver = aside < UMBRELLA.half + shot.width / 2
      if (isOver) shot.endsAt = foe.y - canopyAt(aside)
      else delete shot.endsAt
    }
    const isCaught = (shot: Shot) => {
      const aside = Math.abs(shot.x - foe.x)
      const top = foe.y - canopyAt(aside)
      const reach = UMBRELLA.half + shot.width / 2
      const isOn = shot.y >= top && shot.y - shot.height < top + CELL
      return isSung(shot) && aside < reach && isOn
    }
    const caught = run.shots.filter(isCaught)
    if (caught.length > 0) {
      const [{ x, y }] = caught
      run.shots = run.shots.filter((shot) => !caught.includes(shot))
      run.events.push({ type: "antic", foe: "huffkin", what: "pings", x, y })
    }
    const isSinging = otherOf(foe, run)?.mood === "strike"
    return (!isRaining(run) && !isSinging) || foe.moodSteps > LONGEST
  },
}

/** Get under it, and stay there. He is out of breath right beside you when it is over. */
export const umbrella = { huffkin: HIS_UMBRELLA, treble: HER_UMBRELLA } as const
