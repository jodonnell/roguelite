import { draw, pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, keepSafe, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"
import {
  isLacking,
  keepIdea,
  remember,
  type Rows,
  rowsOf,
} from "./hundredwightAgain"
import {
  HANG_STEPS,
  ATTACKS,
  isFalling,
  isHanging,
  isInRing,
  isWhirling,
  partsOf,
} from "./hundredwightAttacks"
import {
  antic,
  fly,
  footOf,
  hug,
  sit,
  shake,
  turnOver,
} from "./hundredwightFlights"
import {
  DISTRACTED,
  flip,
  heftOf,
  isDistracted,
  isDistraction,
  panX,
  scalesIn,
  setHeft,
  sideOf,
  OVER_STEPS,
  WAKE_STEPS,
} from "./hundredwightHeft"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups are this much of what they are at first. */
  pace: number
  idleSteps: number
  /** What he does, a row at a time. He goes through them once, and then chooses. */
  rows: Rows
  /** He hits so many times as hard. */
  fury: number
}>

const HEALTH = 1450
/** Whoever goes this far has seen enough. */
const SKIPS_AFTER = 110
const SKIPS_FROM = 24
const CRACK_STEPS = 56
/** While he lies open a blow does so much more. */
const OPEN_SOFT = 1.7
/** Now and then, whoever stands near him gets the ring. */
const KEEPS_AWAY = 30
/** So much of his health, lost to blows in a row, tips him over. */
const TIPS_AT = 0.085
/** But no single blow does more than this part of it. */
const MOST = 0.5
/** Blows are in a row if no more than this is between them. Then he comes to rest. */
const IN_A_ROW = 110
const STEADIES = 0.01

const PHASES: readonly Phase[] = [
  // He sits in his pan, and one comes to him.
  {
    from: 1,
    pace: 1,
    idleSteps: 10,
    rows: [
      ["heave", "ounces", "whirl"],
      ["ounces", "heave", "whirl"],
      ["whirl", "ounces", "heave"],
    ],
    fury: 1,
  },
  // He comes over to whoever is in the other one.
  {
    from: 0.67,
    pace: 1,
    idleSteps: 7,
    rows: [
      ["leap", "ounces", "leap"],
      ["whirl", "leap", "ounces"],
      ["leap", "whirl", "leap"],
    ],
    fury: 1.05,
  },
  // He comes down on people from the hook, anywhere.
  {
    from: 0.34,
    pace: 0.95,
    idleSteps: 5,
    rows: [
      ["hang", "leap", "whirl"],
      ["ounces", "hang", "leap"],
      ["hang", "whirl", "hang"],
    ],
    fury: 1.1,
  },
]

/** So fast he comes over the pan again that he falls into. */
const FALLS_ASIDE = 12

const isOnBack = ({ attack }: Foe) => attack === "thrown" || attack === "over"
const isOpen = (foe: Foe) =>
  isOnBack(foe) || isDistracted(foe) || isHanging(foe)

/** He takes his place, in the pan that is farther from the door. */
const takePlace = (foe: Foe, run: Run) => {
  const { hero } = run
  const side = flip(sideOf(hero.x))
  setHeft(foe, { side, came: hero.x, top: hero.y })
  const scales = scalesIn(run)
  if (scales) Object.assign(scales, { turn: side, wasTurn: side })
  remember(foe, run)
  foe.attack = "wake"
  Object.assign(foe, { x: panX(scales, side, foe), y: footOf(foe, run) })
}

/** The little ones in the other pan try to lift him, as they do every day. */
const wake = (foe: Foe, run: Run) => {
  keepSafe(foe)
  // Nor does he harm anybody.
  sit(foe, run)
  const { came } = heftOf(foe)
  const isSeen = Math.abs(run.hero.x - came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "rises")
  foe.attack = "ready"
  setMood(foe, "idle")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  setHeft(foe, { row: [], last: -1, rocks: 0 })
  foe.attack = "crack"
  setMood(foe, "idle")
  // Plumb stays, as nobody else could lift it.
  run.shots = run.shots.filter(
    ({ isFriendly, look }) => isFriendly || look === "plumb",
  )
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
}

const rowsNow = (foe: Foe) => rowsOf(foe) ?? PHASES[foe.cracks].rows

/** Another row than the last one, once he has shown each of them. */
const chooseRow = (foe: Foe, run: Run) => {
  const rows = rowsNow(foe)
  const others = rows.map((_, i) => i).filter((i) => i !== heftOf(foe).last)
  const last = foe.turns < rows.length ? foe.turns : pick(run, others)
  const row = foe.turns === 0 ? opened(foe, run, rows[0]) : rows[last]
  foe.turns += 1
  setHeft(foe, { row, last })
}

/** What comes next. He does nothing twice running, and nothing that he has no things for. */
const nextAttack = (foe: Foe, run: Run): string => {
  const mayBe = (one: string) => one !== foe.solo && !isLacking(one, run)
  const isStart = foe.turns === 0
  if (!heftOf(foe).row.some(mayBe)) chooseRow(foe, run)
  // All of that row may need his ring, or be what he has just done.
  if (!heftOf(foe).row.some(mayBe))
    setHeft(foe, { row: rowsNow(foe).flat().filter(mayBe).slice(0, 1) })
  const { row } = heftOf(foe)
  const at = row.findIndex(mayBe)
  setHeft(foe, { row: row.slice(at + 1) })
  const isTooNear = foe.cracks < 2 && !isStart && isInRing(foe, run)
  const isShooed = isTooNear && draw(run, 100) < KEEPS_AWAY
  return isShooed && mayBe("whirl") ? "whirl" : row[at]
}

const begin = (foe: Foe, run: Run, attack: string) => {
  foe.attack = attack
  foe.solo = attack
  setMood(foe, "windup")
  setHeft(foe, { left: ATTACKS[attack].times?.[foe.cracks] ?? 1 })
  turnToHero(foe, run)
}

/** Something may have stopped him between two attacks: he has nothing to rest from. */
const restOf = (attack: string, pace: number) => {
  // What he owes to somebody's skill lasts as long in the end as at first.
  if (attack === "over") return OVER_STEPS
  if (isDistraction(attack)) return DISTRACTED[attack]
  return attack in ATTACKS ? ATTACKS[attack].restSteps * pace : 0
}

/** He is done with something that left him open, or with an attack. */
const goOn = (foe: Foe, run: Run) => {
  const isAttack = foe.attack in ATTACKS
  if (isAttack && heftOf(foe).row.length === 0) {
    foe.attack = "spent"
    setMood(foe, "rest")
    antic(foe, run, "spent")
    return
  }
  const wasOver = foe.attack === "over"
  foe.attack = "ready"
  setMood(foe, "idle")
  if (!wasOver) return
  // He has had enough of that, and comes for whoever did it.
  antic(foe, run, "rises")
  chooseRow(foe, run)
  const comes = foe.cracks < 2 || isLacking("hang", run) ? "leap" : "hang"
  setHeft(foe, { row: [comes, ...heftOf(foe).row] })
}

/** What struck him in a row has him rock, until he comes to rest. */
const steady = (foe: Foe) => {
  const { rocks, quiet } = heftOf(foe)
  const isOver = quiet >= IN_A_ROW
  setHeft(foe, {
    quiet: quiet + 1,
    rocks: isOver ? Math.max(0, rocks - STEADIES) : rocks,
  })
}

/**
 * Each blow has him rock further, unless it is a little one that comes home. His ring he
 * swings to the end, whoever strikes him.
 */
const rock = (foe: Foe, run: Run, isHome: boolean) => {
  const { had, rocks, isUp } = heftOf(foe)
  const lost = Math.max(0, had - foe.health) / HEALTH
  setHeft(foe, { had: foe.health, quiet: 0 })
  if (isHome || isUp || isOnBack(foe) || foe.safeSteps > 0) return
  const now = Math.min(1, rocks + Math.min(MOST, lost / TIPS_AT))
  setHeft(foe, { rocks: now })
  if (now < 1 || foe.attack === "whirl") return
  setHeft(foe, { height: 0 })
  turnOver(foe, run)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.attack) takePlace(foe, run)
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const phase = PHASES[foe.cracks]
  const { isUp, side, beside } = heftOf(foe)
  const next = PHASES.at(foe.cracks + 1)
  if (next && foe.health <= next.from * HEALTH && !isUp) crack(foe, run)
  if (foe.attack === "thrown") {
    foe.vx = 0
    fly(foe, run)
    return
  }
  if (isUp && foe.mood !== "strike") {
    // Something has stopped him up there, and now he falls.
    const far = (beside ?? panX(scalesIn(run), side, foe)) - foe.x
    foe.vx = Math.max(-FALLS_ASIDE, Math.min(FALLS_ASIDE, far))
    fly(foe, run)
    return
  }
  switch (foe.mood) {
    case "idle":
      sit(foe, run)
      turnToHero(foe, run)
      if (foe.attack === "crack") {
        keepSafe(foe)
        if (foe.moodSteps < CRACK_STEPS) break
      } else if (foe.moodSteps < phase.idleSteps) break
      begin(foe, run, nextAttack(foe, run))
      break
    case "windup":
      sit(foe, run)
      if (foe.moodSteps < ATTACKS[foe.attack].windupSteps * phase.pace) break
      setMood(foe, "strike")
      break
    case "strike":
      if (!ATTACKS[foe.attack].strike(foe, run)) break
      // Something may have been the end of it, or of him.
      if (foe.attack === "thrown") break
      setMood(foe, "rest")
      if (heftOf(foe).beside !== null && foe.attack === "hang") {
        foe.attack = "stuck"
        antic(foe, run, "stuck")
      }
      break
    case "rest":
      sit(foe, run)
      if (foe.moodSteps >= restOf(foe.attack, phase.pace)) goOn(foe, run)
      break
  }
}

/**
 * A boss: the counterweight of the moon, which fell from its hook long ago. He sits in
 * the scales of the weigh house, too heavy for all that was ever put in the other pan.
 * Whoever jumps into that while his hands aren't at the chains throws him up, and nothing
 * hurts him like his own weight. Every blow counts, and enough of them in a row tip him
 * over. In the end he hangs over people, and where there is no pan he goes through the floor.
 * And if somebody sends one of his little ones home to him, he has no thought for anything else.
 */
export const hundredwight: FoeKind = {
  name: "Hundredwight",
  mark: "W",
  width: 180,
  height: 190,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 28,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isFalling(foe) && !isWhirling(foe),
  softness: (foe) => (isOpen(foe) ? OPEN_SOFT : 1),
  opening(foe) {
    if (!isOpen(foe)) return null
    if (isHanging(foe)) return opensFor(HANG_STEPS - foe.moodSteps, HANG_STEPS)
    // All of it is still to come until he has come down.
    if (foe.attack === "thrown") return opensFor(OVER_STEPS, OVER_STEPS)
    const steps = restOf(foe.attack, 1)
    return opensFor(steps - foe.moodSteps, steps)
  },
  feels(foe, run, { look }) {
    const isHome = look === "ounce"
    rock(foe, run, isHome)
    if (isHome) hug(foe, run)
  },
  act(foe, run) {
    const { isUp: wasUp, vx, vy } = heftOf(foe)
    if (wasUp) Object.assign(foe, { vx, vy })
    steady(foe)
    act(foe, run)
    keepIdea(foe, run)
    shake(foe, run)
    if (heftOf(foe).isUp) setHeft(foe, { vx: foe.vx, vy: foe.vy })
  },
}
