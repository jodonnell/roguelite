import { type Box, boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import {
  GRAVITY,
  isLaid,
  isOnTable,
  serve,
  setTray,
  tableIn,
  trayOf,
  wayOutOfCorner,
} from "./butlerflyTray"

type Attack = Readonly<{
  windupSteps: number
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  restSteps: number
}>

/** What he does in all parts of the fight, for whoever does it. */
export const antic = (foe: Foe, run: Run, what: string) =>
  run.events.push({
    type: "antic",
    foe: foe.kind,
    what,
    x: foe.x,
    y: foe.y - foe.height / 2,
  })

const HAND = { ahead: 46, up: 176 }
const handOf = ({ x, y, facing }: Foe) => ({
  x: x + facing * HAND.ahead,
  y: y - HAND.up,
})

/** So long a dish flies. */
const FLIES = 40
/** What he brings in each part, one after the other: "table" is a plate for that. */
const MENUS = [
  ["plate", "table", "plate"],
  ["plate", "broth", "table", "plate"],
  ["broth", "plate", "table", "broth", "plate"],
] as const
const APART = [26, 19, 15]
/** Every second one comes down where the hero is running to. */
const LEADS = 0.7

const targetOf = (run: Run, which: number, isForTable: boolean) => {
  const { hero } = run
  const ahead = which % 2 ? hero.vx * FLIES * LEADS : 0
  const table = tableIn(run.rooms[run.at].grid)
  if (!isForTable || !table)
    return { x: hero.x + ahead, y: hero.y - hero.height * 0.3 }
  const near = Math.min(table.right - CELL, Math.max(table.left + CELL, hero.x))
  return { x: near, y: table.y + 8 }
}

const CLOCHE = { size: 84, damage: 23, speed: 10.5 }
const CLOCHES_APART = 34
/** `lifted` is how much higher he flicks it at somebody on the table. */
export const NAPKIN = { reach: 236, low: 62, high: 176, lifted: 112, steps: 13 }

/** From above he lets so many fall, one after the other. */
const AIR = { height: 7.4 * CELL, rises: 30, speed: 4.4, leaves: 12 }
const DROPS = [
  ["plate", "plate", "broth", "plate", "plate"],
  ["plate", "broth", "plate", "plate", "broth", "plate"],
] as const
const DROPS_APART = [21, 17]
const DROP_FLIES = 46
/** He comes down by himself in so many steps. */
const SINKS = 26
const ASIDE = [0, 90, -70, 40, -110, 0]

const CLOTH = { steps: 10, damage: 20 }
const PUDDING = { size: 132, damage: 30, speed: 7.6 }

/** Sauce runs over the edge of his tower, and comes down on both sides of him. */
const SLOPS = [150, -150]
export const slop = (foe: Foe, run: Run) => {
  const from = { x: foe.x, y: foe.y - 250 }
  for (const aside of SLOPS) {
    serve(run, "broth", from, { x: foe.x + aside, y: foe.y }, 50)
  }
}

/** What lies on the table flies up, and comes down about the hero. */
const tossUp = (run: Run) => {
  const laid = run.shots.filter(isLaid)
  laid.forEach((plate, i) => {
    const steps = 52 + i * 9
    const far = run.hero.x + ASIDE[i % ASIDE.length] - plate.x
    Object.assign(plate, {
      isDown: false,
      age: 0,
      lasts: undefined,
      gravity: GRAVITY,
      vx: far / steps,
      vy: (run.hero.y - 60 - plate.y) / steps - (GRAVITY * steps) / 2,
    })
  })
}

/** Whoever stands on the table is tipped off it. */
const tipOff = (foe: Foe, run: Run) => {
  if (!isOnTable(run)) return
  hurtHero(run, CLOTH.damage, foe.x, { foe })
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** China, one plate after the other, and soup among it later on. */
  china: {
    windupSteps: 42,
    strike(foe, run) {
      const menu = MENUS[foe.cracks]
      const apart = APART[foe.cracks]
      const which = Math.floor(foe.moodSteps / apart)
      if (foe.moodSteps % apart === 1 && which < menu.length) {
        const what = menu[which]
        const look = what === "broth" ? "broth" : "plate"
        const to = targetOf(run, which, what === "table")
        serve(run, look, handOf(foe), to, FLIES)
        antic(foe, run, "serves")
      }
      return foe.moodSteps >= (menu.length - 1) * apart + 4
    },
    restSteps: 26,
  },
  /** A silver dome, along the floor. */
  cloche: {
    windupSteps: 40,
    strike(foe, run) {
      const count = Math.min(2, 1 + foe.cracks)
      const { moodSteps, facing } = foe
      if (moodSteps % CLOCHES_APART === 1) {
        const { size, damage, speed } = CLOCHE
        launch(run, {
          look: "cloche",
          size,
          damage,
          gravity: 0,
          x: foe.x + facing * 60,
          y: foe.y,
          vx: facing * (speed + foe.cracks),
          vy: 0,
        })
      }
      return moodSteps >= (count - 1) * CLOCHES_APART + 8
    },
    restSteps: 30,
  },
  /** At whoever stands right before him. */
  napkin: {
    windupSteps: 30,
    strike: (foe) => foe.moodSteps >= NAPKIN.steps,
    restSteps: 30,
  },
  /** He opens his tails, and serves from above. */
  above: {
    windupSteps: 44,
    strike(foe, run) {
      const { moodSteps, homeY, cracks } = foe
      const menu = DROPS[Math.max(0, cracks - 1)]
      const apart = DROPS_APART[Math.max(0, cracks - 1)]
      const last = AIR.rises + menu.length * apart
      const isSinking = moodSteps > last
      const way = Math.min(1, moodSteps / AIR.rises)
      const up = isSinking ? 1 - (moodSteps - last) / SINKS : way * (2 - way)
      foe.vy = homeY - Math.max(0, up) * AIR.height - foe.y
      const far = run.hero.x - foe.x
      const out = wayOutOfCorner(foe, run)
      foe.vx =
        isSinking && out !== 0
          ? out * AIR.leaves
          : Math.sign(far) * Math.min(AIR.speed, Math.abs(far) / 12)
      const since = moodSteps - AIR.rises
      const which = Math.floor(since / apart)
      if (since >= 0 && since % apart === 0 && which < menu.length) {
        const aside = ASIDE[which % ASIDE.length]
        const to = { x: run.hero.x + aside, y: run.hero.y - 40 }
        serve(run, menu[which], { x: foe.x, y: foe.y }, to, DROP_FLIES)
        antic(foe, run, "serves")
      }
      return moodSteps >= last + SINKS
    },
    restSteps: 34,
  },
  /** The trick with the tablecloth. */
  cloth: {
    windupSteps: 46,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        setTray(foe, { bare: 0 })
        antic(foe, run, "pulls")
        tossUp(run)
      }
      if (foe.moodSteps <= 3) tipOff(foe, run)
      return foe.moodSteps >= CLOTH.steps
    },
    restSteps: 34,
  },
  /** What was meant to come last, at the wedding. It burns. */
  pudding: {
    windupSteps: 56,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        const { size, damage, speed } = PUDDING
        launch(run, {
          look: "pudding",
          size,
          damage,
          gravity: 0,
          x: foe.x + foe.facing * 80,
          y: foe.y,
          vx: foe.facing * speed,
          vy: 0,
        })
      }
      return foe.moodSteps >= 12
    },
    restSteps: 40,
  },
  /** If nobody brings his tower down, he serves all of it at once. */
  round: {
    windupSteps: 36,
    strike(foe, run) {
      const { dishes } = trayOf(foe)
      if (foe.moodSteps % 7 === 1 && dishes.length > 0) {
        const at = handOf(foe)
        const which = Math.floor(foe.moodSteps / 7)
        const aside = ASIDE[which % ASIDE.length]
        const to = { x: run.hero.x + aside, y: run.hero.y - 60 }
        serve(run, "plate", at, to, FLIES)
        setTray(foe, { dishes: dishes.slice(0, -1) })
      }
      return trayOf(foe).dishes.length === 0
    },
    restSteps: 34,
  },
}

export const isAirborne = (foe: Foe) => foe.y < foe.homeY - 1

/** Whether his tails are spread. They take a moment to fold. */
const isSpread = ({ attack, mood, moodSteps, tray, cracks, turns }: Foe) =>
  attack === "above" ||
  attack === "crack" ||
  (mood === "idle" &&
    (tray?.last === "above" || (cracks > 0 && turns === 0)) &&
    moodSteps < 20)
const SPREAD = { wide: 146, low: 60, high: 250 }
/** His tray, or the hand that holds something out. */
const HELD = { ahead: 88, low: 50, high: 176 }
/** His tails, as he walks. */
const TAILS = { behind: 110, high: 150 }

/** All of him that isn't his body: a blow at that is one at him, and only his napkin hurts. */
export const partsOf = (foe: Foe, tower: number): Part[] => {
  const { x, y, facing, attack, mood } = foe
  const parts: Part[] = []
  if (tower > 0 && attack !== "down") {
    const top = boxOf(foe).top
    const box = { left: x - 44, right: x + 44, top: top - tower, bottom: top }
    parts.push({ box, hurts: false })
  }
  if (attack !== "down") {
    const held = x + facing * HELD.ahead
    const box = {
      left: Math.min(x, held),
      right: Math.max(x, held),
      top: y - HELD.high,
      bottom: y - HELD.low,
    }
    parts.push({ box, hurts: false })
    const tail = x - facing * TAILS.behind
    const tails = {
      left: Math.min(x, tail),
      right: Math.max(x, tail),
      top: y - TAILS.high,
      bottom: y - 8,
    }
    parts.push({ box: tails, hurts: false })
  }
  if (isSpread(foe)) {
    const { wide, low, high } = SPREAD
    const box = { left: x - wide, right: x + wide, top: y - high, bottom: y - low } // prettier-ignore
    parts.push({ box, hurts: false })
  }
  if (attack === "napkin" && mood === "strike") {
    const far = x + facing * NAPKIN.reach
    const up = trayOf(foe).isUpward ? NAPKIN.lifted : 0
    const box: Box = {
      left: Math.min(x, far),
      right: Math.max(x, far),
      top: y - NAPKIN.high - up,
      bottom: y - NAPKIN.low - up,
    }
    parts.push({ box, hurts: true })
  }
  return parts
}
export const isFlicking = ({ attack, mood }: Foe) =>
  attack === "napkin" && mood === "strike"
