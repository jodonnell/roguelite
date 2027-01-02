import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { isOnTable, serve, setTray, tableIn, trayOf } from "./butlerflyTray"
import type { Foe, Part } from "./foe"

type Attack = Readonly<{
  windupSteps: number
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  /** Before the next of his row: after the last one he is out of breath. */
  restSteps: number
}>

/** So long before each of his blows he rings for it, whatever it is. */
export const RINGS_BEFORE = 14

/** What he does in all parts of the fight, for whoever does it. */
export const antic = (foe: Foe, run: Run, what: string) =>
  run.events.push({
    type: "antic",
    foe: foe.kind,
    what,
    x: foe.x,
    y: foe.y - foe.height / 2,
  })

const HAND = { ahead: 54, up: 176 }
const handOf = ({ x, y, facing }: Foe) => ({
  x: x + facing * HAND.ahead,
  y: y - HAND.up,
})

/** He comes down, or goes up, no faster than this. */
export const riseTo = (foe: Foe, up: number, most = 9) => {
  const far = foe.homeY - up - foe.y
  foe.vy = Math.sign(far) * Math.min(most, Math.abs(far))
}

/** His dome goes along the floor before him, to a little behind where the hero was. */
const DOME = { speed: 11.5, from: -50, to: 118, high: 78 }
const SLIDES = { past: 2.2 * CELL, least: 4.5 * CELL, most: 12 * CELL }

/** It is taller than anybody jumps, and goes no way but forward, from behind his coat. */
export const NAPKIN = {
  behind: 20,
  reach: 226,
  low: 24,
  high: 240,
  steps: 12,
  lunge: 7,
}

/** It comes down right before him, over whoever stays there, and is as high as a jump. */
const LID = { from: -60, to: 190, high: 230, falls: 3, steps: 12 }

const CHINA = { count: 3, apart: 36, flies: 52, leads: 0.6 }
const SOUP = { asides: [0, 320, -320], apart: 9, flies: 72 }

/** So high he hangs over the hero, where a jump still gets at him. */
const AIR = { up: 3.1 * CELL, rises: 26, speed: 4.8, sinks: 24 }
/** Two of them are soup, which splashes: one has to get further away from those. */
const DROPS = ["plate", "broth", "plate", "plate", "broth", "plate"] as const
const DROPS_APART = 26
const DROP_FLIES = 42

/** What goes to and fro takes so long for each way, however near the two are. */
const RALLY = [54, 50, 46]

const CLOTH = { steps: 10, damage: 16 }

/** Throws what is hit to and fro, or hits it back. */
const volley = (look: "tray" | "pudding", windupSteps: number): Attack => ({
  windupSteps,
  strike(foe, run) {
    if (foe.moodSteps === 1) {
      const { hero } = run
      const { rally } = trayOf(foe)
      const to = { x: hero.x, y: hero.y - hero.height * 0.3 }
      serve(run, look, handOf(foe), to, RALLY[Math.min(rally, 2)])
      setTray(foe, look === "tray" ? { isBare: true } : { dishes: [] })
      antic(foe, run, rally > 0 ? "returns" : "serves")
    }
    return foe.moodSteps >= 12
  },
  restSteps: 24,
})

/** What he throws that way, for as long as it is in the air. */
export const isRally = (attack: string): attack is "tray" | "pudding" =>
  attack === "tray" || attack === "pudding"

/** He steps back to serve these, as they have a way to go. */
export const isServed = (attack: string) =>
  isRally(attack) || attack === "china" || attack === "soup"

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** To get away from: he claps his dome over whoever stays at his feet. */
  lid: {
    windupSteps: 74,
    strike: (foe) => foe.moodSteps >= LID.steps,
    restSteps: 26,
  },
  /** To jump: he runs his silver dome along the floor. */
  cloche: {
    windupSteps: 66,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        const far = Math.abs(run.hero.x - foe.x) + SLIDES.past
        foe.aimX = Math.min(SLIDES.most, Math.max(SLIDES.least, far))
      }
      foe.vx = foe.facing * DOME.speed
      riseTo(foe, 0)
      return foe.hitWall || foe.moodSteps * DOME.speed >= foe.aimX
    },
    restSteps: 18,
  },
  /** To get past: whoever is behind him by then feels nothing. */
  napkin: {
    windupSteps: 62,
    strike(foe) {
      foe.vx = foe.facing * NAPKIN.lunge
      return foe.moodSteps >= NAPKIN.steps
    },
    restSteps: 18,
  },
  /** To hit back: plates, one after the other. */
  china: {
    windupSteps: 66,
    strike(foe, run) {
      const { count, apart, flies, leads } = CHINA
      const which = Math.floor(foe.moodSteps / apart)
      if (foe.moodSteps % apart === 1 && which < count) {
        const { hero } = run
        const ahead = which % 2 ? hero.vx * flies * leads : 0
        const to = { x: hero.x + ahead, y: hero.y - hero.height * 0.3 }
        serve(run, "plate", handOf(foe), to, flies)
        antic(foe, run, "serves")
      }
      if (foe.moodSteps % apart === apart - RINGS_BEFORE && which < count - 1)
        antic(foe, run, "rings")
      return foe.moodSteps >= (count - 1) * apart + 4
    },
    restSteps: CHINA.flies,
  },
  /** And the one that goes to and fro. */
  tray: volley("tray", 70),
  pudding: volley("pudding", 76),
  /** To run from: he hangs over the hero, and lets go of dish after dish. */
  above: {
    windupSteps: 66,
    strike(foe, run) {
      const { moodSteps } = foe
      const last = AIR.rises + DROPS.length * DROPS_APART
      const isSinking = moodSteps >= last
      riseTo(foe, isSinking ? 0 : AIR.up)
      const far = run.hero.x - foe.x
      foe.vx = Math.sign(far) * Math.min(AIR.speed, Math.abs(far) / 10)
      const since = moodSteps - AIR.rises
      if (since >= 0 && since % DROPS_APART === 0 && !isSinking) {
        const from = { x: foe.x, y: foe.y - 20 }
        const to = { x: foe.x, y: foe.homeY }
        serve(run, DROPS[since / DROPS_APART], from, to, DROP_FLIES)
        antic(foe, run, "serves")
      }
      return moodSteps >= last + AIR.sinks
    },
    restSteps: 16,
  },
  /** It splashes up where it lands, but not as high as the table: stand between two. */
  soup: {
    windupSteps: 66,
    strike(foe, run) {
      const { asides, apart, flies } = SOUP
      const which = Math.floor(foe.moodSteps / apart)
      if (foe.moodSteps % apart === 1 && which < asides.length) {
        const to = { x: run.hero.x + asides[which], y: foe.homeY }
        serve(run, "broth", handOf(foe), to, flies)
        antic(foe, run, "serves")
      }
      return foe.moodSteps >= asides.length * apart
    },
    restSteps: SOUP.flies,
  },
  /** The trick with the tablecloth. He does it once. */
  cloth: {
    windupSteps: 56,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        setTray(foe, { bare: 0 })
        antic(foe, run, "pulls")
      }
      if (foe.moodSteps <= 3 && isOnTable(run))
        hurtHero(run, CLOTH.damage, foe.x, { foe })
      return foe.moodSteps >= CLOTH.steps
    },
    restSteps: 10,
  },
}

/** He hurries to the end of the table that is nearer, and takes hold of its cloth there. */
const HURRIES = 11
export const goToCloth = (foe: Foe, run: Run) => {
  const table = tableIn(run.rooms[run.at].grid)
  if (!table) return
  const { left, right } = table
  const isLeft = foe.x - left < right - foe.x
  const far = (isLeft ? left - 50 : right + 50) - foe.x
  foe.vx = Math.sign(far) * Math.min(HURRIES, Math.abs(far))
  if (Math.abs(far) > HURRIES) foe.moodSteps = Math.min(foe.moodSteps, 12)
  else if (Math.abs(far) > 0 || foe.moodSteps === 1) antic(foe, run, "grips")
  else foe.facing = isLeft ? 1 : -1
}

/** Whether his tails are spread. They take a moment to fold. */
const isSpread = ({ attack, cracks, mood, moodSteps }: Foe) =>
  attack === "crack" ||
  attack === "wake" ||
  (attack === "breath" && moodSteps < 20) ||
  mood === "windup" ||
  mood === "strike" ||
  (cracks === 1 && attack !== "breath") ||
  ((mood === "idle" || mood === "rest") && moodSteps < 20)
const SPREAD = { wide: 195, low: 40, high: 420 }
/** The hand that holds something out. */
const HELD = { ahead: 116, low: 60, high: 210 }
/** His feelers, as he looks up again. */
const FEELERS = { wide: 40, low: 240, high: 280 }
/** His tails, as he walks. */
const TAILS = { behind: 130, high: 180 }
/** How far he leans out with what he runs before him, or throws. */
const LEANS: Readonly<Record<string, readonly [number, number]>> = {
  cloche: [-190, 210],
  china: [-220, 150],
  cloth: [-280, 150],
  napkin: [-330, 272],
  tray: [-220, 232],
  pudding: [-260, 232],
  soup: [-195, 225],
}

/** How wide he sits there, and his dome: over his head, and then before him. */
const SITS = { wide: 234, high: 130 }
const RAISED = { behind: 230, ahead: 195, high: 510 }
const CLAPPED = { behind: 200, ahead: 240, high: 330 }

/** His hand is still behind him for so many steps after he lets go. */
const COMES: Readonly<Record<string, number>> = {
  napkin: 3,
  cloche: 2,
  lid: LID.falls,
}
/** Whether something of him hurts now: his dome, or his napkin. */
export const isHarmful = ({ attack, mood, moodSteps }: Foe) =>
  mood === "strike" && moodSteps >= (COMES[attack] ?? Infinity)

/** All of him that isn't his body: a blow at that is one at him. */
export const partsOf = (foe: Foe, tower: number): Part[] => {
  const { x, y, facing, attack } = foe
  const parts: Part[] = []
  /** From so far before his middle to there, and from so low to so high. */
  const add = (
    [from, to]: readonly [number, number],
    [low, high]: readonly [number, number],
    hurts = false,
  ) => {
    const [left, right] = [x + facing * from, x + facing * to].sort((a, b) => a - b) // prettier-ignore
    parts.push({ box: { left, right, top: y - high, bottom: y - low }, hurts })
  }
  if (attack === "down") add([-SITS.wide, SITS.wide], [8, SITS.high])
  else {
    if (tower > 0) {
      const high = y - boxOf(foe).top
      add([-44, 44], [high, high + tower + 14])
    }
    add([0, HELD.ahead], [HELD.low, HELD.high])
    add([-TAILS.behind, 0], [8, TAILS.high])
    const leans = LEANS[attack]
    if (leans) add(leans, [8, TAILS.high])
  }
  if (attack === "lid" && foe.mood === "windup")
    add([-RAISED.behind, RAISED.ahead], [8, RAISED.high])
  else if (attack === "lid")
    add([-CLAPPED.behind, CLAPPED.ahead], [8, CLAPPED.high])
  if (attack === "breath")
    add([-FEELERS.wide, FEELERS.wide], [FEELERS.low, FEELERS.high])
  if (isSpread(foe)) add([-SPREAD.wide, SPREAD.wide], [SPREAD.low, SPREAD.high])
  if (!isHarmful(foe)) return parts
  const up = trayOf(foe).isUpward ? CELL : 0
  if (attack === "cloche") add([DOME.from, DOME.to], [0, DOME.high], true)
  else if (attack === "lid") add([LID.from, LID.to], [0, LID.high], true)
  else
    add(
      [-NAPKIN.behind, NAPKIN.reach],
      [NAPKIN.low + up, NAPKIN.high + up],
      true,
    )
  return parts
}

/** Whether the hero is where he hurts now, and doesn't dash through it. */
export const catches = (foe: Foe, { hero }: Run): boolean =>
  isHarmful(foe) &&
  hero.move !== "dash" &&
  partsOf(foe, 0).some(({ box, hurts }) => hurts && overlaps(box, boxOf(hero)))
