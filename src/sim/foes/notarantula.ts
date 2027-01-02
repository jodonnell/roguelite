import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"
import { comeDown, LAST_SIGN, PENS, pensOf } from "./notarantulaPens"
import {
  callAll,
  callOff,
  handOut,
  harmsIn,
  isDelivered,
  LEFT,
  readsOf,
  stepThings,
} from "./notarantulaThings"
import {
  antic,
  hangUp,
  type PageName,
  setWill,
  widthOf,
  willOf,
} from "./notarantulaWill"
import { opensFor } from "./opening"

/** How she is after each time that she has cracked. */
type Phase = Readonly<{
  /** With so much of her health left, this begins. */
  from: number
  walks: number
  /** What she does, a row at a time. She goes through them once, and then chooses. */
  rows: readonly (readonly string[])[]
  /** After a row she is worn out for so long. */
  breath: number
}>

const HEALTH = 2060
export const WAKE_STEPS = 84
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
const CRACK_STEPS = 50
/** She comes as near as this, and begins at the latest after so long. */
const CLOSE = 210
const COMES_FOR = 50
/** Between two attacks of one row. */
const LINK_STEPS = 12
/** As soon as the page is turned, it comes. */
const TURNED_STEPS = 24
/** She keeps so far from the walls, so that there is room behind her. */
const EDGE = 250

/** So much of her health, lost to blows in a row, has her wig down over her eyes. */
const SLIPS_AT = 0.12
const IN_A_ROW = 180
const SLIPS_BACK = 1 / 160
const REELS_FOR = 110
/** While she holds something dear, or sees nothing, a blow does so much more. */
const SOFT = 1.5

const PHASES: readonly Phase[] = [
  {
    from: 1,
    walks: 4.6,
    rows: [["bath"], ["stab", "carpet"], ["stab", "bath"], ["carpet", "stab"]],
    breath: 70,
  },
  {
    from: 0.7,
    walks: 5.2,
    rows: [["stamp"], ["cat", "stab"], ["bath", "stamp"], ["stab", "stamp"]],
    breath: 66,
  },
  {
    from: 0.38,
    walks: 6,
    rows: [["sign"], ["all"], ["stamp", "sign"], ["bath", "stamp", "stab"]],
    breath: 66,
  },
]

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
const isPage = (name: string): name is PageName =>
  name === "all" || name in LEFT

const comeOn = (foe: Foe) => {
  foe.attack = ""
  setMood(foe, "idle")
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  const isSeen = Math.abs(run.hero.x - willOf(foe).came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  foe.safeSteps = 0
  antic(foe, run, "looks up")
  comeOn(foe)
}

/** What she does next: first all that she can do now, and then no row twice running. */
const chooseRow = (foe: Foe, run: Run) => {
  const { rows } = phaseOf(foe)
  const others = rows.map((_, i) => i).filter((i) => i !== willOf(foe).last)
  const last = foe.turns < rows.length ? foe.turns : pick(run, others)
  const row = foe.turns === 0 ? opened(foe, run, rows[0]) : rows[last]
  foe.turns += 1
  setWill(foe, { last, row })
}

const begin = (foe: Foe, run: Run) => {
  if (willOf(foe).row.length === 0) chooseRow(foe, run)
  const [attack, ...row] = willOf(foe).row
  setWill(foe, { row })
  turnToHero(foe, run)
  foe.attack = attack
  setMood(foe, "windup")
  if (!isPage(attack)) return
  hangUp(foe, run, attack)
  callAll(foe, run, attack)
  antic(foe, run, `reads ${attack}`)
}

/** She is through with an attack. She goes on with her row, or is worn out. */
const finish = (foe: Foe) => {
  if (willOf(foe).row.length > 0) {
    setMood(foe, "idle")
    return
  }
  foe.attack = "tired"
  setMood(foe, "rest")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  setWill(foe, { row: [], last: -1 })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, foe.cracks === 1 ? "cracks" : "ends it")
}

/** She comes up to the hero, and not only with what she reads. */
const come = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const isNear = Math.abs(run.hero.x - foe.x) < CLOSE
  foe.vx = isNear ? 0 : foe.facing * phaseOf(foe).walks
  if (foe.moodSteps < LINK_STEPS) return
  const isBound = willOf(foe).row.length > 0
  if (isBound || isNear || foe.moodSteps > COMES_FOR) begin(foe, run)
}

const idle = (foe: Foe, run: Run) => {
  // Something may have thrown her out of what she was reading.
  setWill(foe, { page: null })
  callOff(foe)
  comeDown(foe)
  const next = PHASES.at(foe.cracks + 1)
  if (foe.attack === "crack") {
    if (foe.moodSteps >= CRACK_STEPS) comeOn(foe)
  } else if (next && foe.health <= next.from * HEALTH) crack(foe, run)
  else come(foe, run)
}

const read = (foe: Foe, what: PageName) => {
  comeDown(foe)
  const reads = readsOf(what)
  if (willOf(foe).page?.heir === "lord") {
    foe.moodSteps = Math.max(foe.moodSteps, reads - TURNED_STEPS)
  }
  if (foe.moodSteps < reads) return
  handOut(foe)
  setMood(foe, "strike")
}

/** How long she still winds up. Her warnings are counted from here. */
export const stepsToStrike = ({ mood, attack, moodSteps }: Foe): number => {
  if (mood !== "windup") return Infinity
  const all = isPage(attack) ? readsOf(attack) : PENS[attack]?.windupSteps
  return (all ?? Infinity) - moodSteps
}

const windup = (foe: Foe, run: Run) => {
  if (isPage(foe.attack)) {
    read(foe, foe.attack)
    return
  }
  const left = stepsToStrike(foe)
  const { windup: lifts } = PENS[foe.attack]
  lifts(foe, run, left)
  if (left <= 0) setMood(foe, "strike")
}

const strike = (foe: Foe, run: Run) => {
  if (!isPage(foe.attack)) {
    if (PENS[foe.attack].strike(foe, run)) setMood(foe, "rest")
    return
  }
  comeDown(foe)
  if (isDelivered(foe, run)) finish(foe)
}

/** She does nothing but breathe, or look for her wig. */
const rest = (foe: Foe) => {
  comeDown(foe)
  const { attack, moodSteps } = foe
  if (attack === "tired") {
    if (moodSteps >= phaseOf(foe).breath) comeOn(foe)
  } else if (attack === "reels") {
    if (moodSteps >= REELS_FOR) comeOn(foe)
  } else if (moodSteps >= (PENS[attack]?.restSteps ?? 0)) finish(foe)
}

/** She drops whatever she was about to do, and that is open to more than a plain blow. */
const drop = (foe: Foe, what: "touched" | "reels") => {
  callOff(foe)
  setWill(foe, { page: null, row: [], slipped: 0 })
  foe.attack = what
  setMood(foe, "rest")
}

/** She holds on to what she was left, and has eyes for nothing else. */
const hold = (foe: Foe, run: Run) => {
  comeDown(foe)
  if (foe.attack !== "touched") drop(foe, "touched")
  const { holds } = willOf(foe)
  setWill(foe, { holds: holds - 1 })
  if (holds > 1) return
  antic(foe, run, "sighs")
  comeOn(foe)
}

/** She drives nobody into a corner. */
const keepOut = (foe: Foe, run: Run) => {
  const edge = foe.attack === "stamp" ? EDGE / 2 : EDGE
  const wide = widthOf(run)
  if (foe.x + foe.vx < edge) foe.vx = Math.min(8, edge - foe.x)
  if (foe.x + foe.vx > wide - edge) foe.vx = Math.max(-8, wide - edge - foe.x)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.will) {
    setWill(foe, { came: run.hero.x, had: foe.health })
    if (foe.mood === "idle") foe.attack = "wake"
  }
  foe.vx = 0
  foe.vy = 0
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const { age, quiet, slipped, print } = willOf(foe)
  setWill(foe, {
    age: age + 1,
    quiet: quiet + 1,
    slipped: quiet > IN_A_ROW ? Math.max(0, slipped - SLIPS_BACK) : slipped,
    print: print && { ...print, age: print.age + 1 },
  })
  const isReading = foe.mood === "windup" && isPage(foe.attack)
  stepThings(foe, run, isReading ? stepsToStrike(foe) : 0)
  if (foe.health <= 0) return
  if (willOf(foe).holds > 0) hold(foe, run)
  else if (foe.mood === "idle") idle(foe, run)
  else if (foe.mood === "windup") {
    windup(foe, run)
    if (stepsToStrike(foe) === LAST_SIGN) antic(foe, run, "pricks up")
  } else if (foe.mood === "strike") strike(foe, run)
  else rest(foe)
  keepOut(foe, run)
}

/** With each blow her wig slips further, until she sees nothing any more. */
const feels = (foe: Foe, run: Run) => {
  const { had, slipped, holds } = willOf(foe)
  const lost = Math.max(0, had - foe.health) / HEALTH
  setWill(foe, { had: foe.health, quiet: 0 })
  const { attack } = foe
  const isBusy = attack === "reels" || attack === "crack" || attack === "wake"
  if (isBusy || holds > 0) return
  setWill(foe, { slipped: slipped + lost / SLIPS_AT })
  if (willOf(foe).slipped < 1) return
  drop(foe, "reels")
  antic(foe, run, "reels")
}

/** So far all of her goes ahead, behind her and up, by what she does with herself. */
type Reach = Readonly<{ ahead: number; behind: number; high: number }>
const STANDS: Reach = { ahead: 240, behind: 232, high: 205 }
const REACHES: Readonly<Record<string, Reach>> = {
  stab: { ahead: 250, behind: 235, high: 520 },
  sign: { ahead: 250, behind: 400, high: 450 },
  stamp: { ahead: 235, behind: 235, high: 520 },
  bath: { ahead: 230, behind: 225, high: 500 },
  cat: { ahead: 240, behind: 215, high: 450 },
  all: { ahead: 285, behind: 285, high: 470 },
}
/** Her wig, and the two pens in it, which stand up now and then. */
const WIG = { half: 90, high: 425 }
const legsOf = ({ x, y, facing, mood, attack }: Foe) => {
  const isAtIt = mood === "windup" || mood === "strike"
  const { ahead, behind, high } = (isAtIt && REACHES[attack]) || STANDS
  return {
    box: {
      left: x - (facing < 0 ? ahead : behind),
      right: x + (facing > 0 ? ahead : behind),
      top: y - high,
      bottom: y,
    },
    hurts: false,
  }
}

const wigOf = ({ x, y }: Foe) => ({
  box: {
    left: x - WIG.half,
    right: x + WIG.half,
    top: y - WIG.high,
    bottom: y,
  },
  hurts: false,
})

/**
 * The last boss: a spider who is the notary of the castle. She reads out what the hero
 * gets, and then it comes. Whoever hits the page turns it over, and she gets it herself.
 * Nobody has ever left her anything, so she has eyes for nothing else for a while. First
 * she holds the page before her, then behind her, and at last there is one with
 * everything on it. In between she stabs and stamps, and after each row she is worn out.
 */
export const notarantula: FoeKind = {
  name: "Notarantula",
  mark: "Z",
  width: 208,
  height: 296,
  health: HEALTH,
  weight: 100,
  touch: 20,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: (foe) => [legsOf(foe), wigOf(foe), ...pensOf(foe), ...harmsIn(foe)],
  isBodyHarmless: () => true,
  softness: ({ attack }) =>
    attack === "touched" || attack === "reels" ? SOFT : 1,
  opening(foe) {
    const { holds, things } = willOf(foe)
    if (foe.attack === "reels") {
      return opensFor(REELS_FOR - foe.moodSteps, REELS_FOR)
    }
    if (foe.attack !== "touched") return null
    const all = things.map(({ phase, name }) =>
      phase === "held" ? LEFT[name].holds : 0,
    )
    return opensFor(holds, Math.max(holds, ...all))
  },
  feels,
  act,
}
