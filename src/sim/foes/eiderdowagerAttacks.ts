import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Air, courseOf, PLUMP, sideOf } from "./eiderdowagerCourses"
import { type Foe, turnToHero } from "./foe"

type Move = (foe: Foe, run: Run, air: Air) => void

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** So long before the strike she has made up her mind where it goes. */
  settledSteps: number
  /** Decides, as the wind-up begins, from where she attacks. */
  choose?: Move
  /** Moves her through the wind-up, `left` steps before she has decided. */
  gather: (foe: Foe, run: Run, air: Air, left: number) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run, air: Air) => boolean
  rest: Move
}>

const middleOf = ({ hero }: Run) => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

/** Gets to a place in just so many steps, slower and slower. */
const arrive = (foe: Foe, x: number, y: number, left: number) => {
  const part = left <= 1 ? 1 : 2 / (left + 1)
  foe.vx = (x - foe.x) * part
  foe.vy = (y - foe.y) * part
}

/** Flies to a place at this speed at most, and stays there. */
export const flyTo = (foe: Foe, x: number, y: number, most: number) => {
  const [right, down] = [x - foe.x, y - foe.y]
  const distance = Math.hypot(right, down) || 1
  const speed = Math.min(most, distance * 0.14)
  foe.vx += ((right / distance) * speed - foe.vx) * 0.22
  foe.vy += ((down / distance) * speed - foe.vy) * 0.22
}

const SINK_SPEED = 13

/** Lets herself down on the floor, and lies there. */
const sink: Move = (foe) => {
  foe.vx *= 0.8
  foe.vy = foe.isGrounded ? 0.5 : Math.min(SINK_SPEED, foe.vy + 0.9)
}

/** Follows the way that is sewn into the air. */
const follow = (foe: Foe, air: Air): boolean => {
  const course = courseOf(foe, air)
  if (!course) return true
  const gone = foe.moodSteps * course.speed
  const { x, y } = course.at(Math.min(gone, course.length))
  foe.vx = x - foe.x
  foe.vy = y - foe.y
  return gone >= course.length
}

/** From the wall that is farther from the hero, towards it. */
const fromFarSide: Move = (foe, { hero }, { middle }) => {
  foe.facing = hero.x > middle ? 1 : -1
}

const startOf = (foe: Foe, air: Air) =>
  courseOf(foe, air)?.at(0) ?? { x: foe.x, y: foe.y }

const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

const TUCK_FROM = 450
const TUCK_FOLLOWS = 26
const TUCK_SPEED = 30

const QUILLS = 5
const QUILL_SPEED = 13
const QUILL_SPREAD = 0.6
const QUILLS_AWAY = 430
/** She hangs so high over the floor then that a jump gets there. */
const QUILLS_FROM = 190
const VOLLEY_STEPS = 34

const PILLOWS = 4
const PILLOW_STEPS = 26
const PILLOWS_FROM = 390
const PILLOW_ASIDE = 70
const PILLOW_FOLLOWS = 6.5

/** Near enough to be reached between two honks. */
const HONKS_AWAY = 500
const HONKS_NO_NEARER = 470
const WADDLE_SPEED = 4
const HONKS = 3
const HONK_STEPS = 44
const HONK_SPEED = 13
const HONK_SIZE = 70
/** It goes just over who stands, and right through who jumps. */
const HIGH_HONK = 152

/** Low enough to be jumped at, through all that she lets fall. */
const MOULT_FROM = 330
const MOULT_AWAY = 300
const MOULT_STEPS = 90
const DOWN_STEPS = 6
/** Each falls this part of the room on from the last, so that they lie even. */
const NEXT_DOWN = 0.618

const DOWN_SPEED = 7.5
/** Once it is known, her down takes its time, and is there when she comes again. */
const SHEDS_EVERY = 13
const LINGERING_SPEED = 2.1
/** How much faster a honk makes it aside. */
const BLOWN_SPEED = 8

const BUTTONS = 3
const BUTTON_SPEED = 15
/** They hang there until the thread is pulled. */
const BUTTON_WAITS = 600
const PULL_STEPS = 24
const BUTTON_BEHIND = 130
const BUTTON_SIZE = 40

/** She pulls at her elastic in jerks, but gets no farther. */
const STRAINS = 2.4

/** For so long she flies on when she was hit out of the air. */
const BATTED_STEPS = 10

/** Whether each attack of this phase has been seen, so that they come together. */
const isInFull = ({ cracks, turns }: Foe) => turns > SEEN_AFTER[cracks]
/** So many attacks are new in each phase, and come by themselves first. */
const SEEN_AFTER = [99, 2, 2]

/**
 * As she sews she leaves buttons on her way, with the thread through them. When she
 * is done she pulls it, and they come along to her. Cut one before, and it snaps.
 */
const leaveButtons = (foe: Foe, run: Run, air: Air) => {
  const course = courseOf(foe, air)
  if (!course) return
  for (let i = 0; i < BUTTONS; i += 1) {
    const place = (course.length * (i + 0.3)) / BUTTONS
    const gone = foe.moodSteps * course.speed - BUTTON_BEHIND
    if (place <= gone - course.speed || place > gone) continue
    const { x, y } = course.at(place)
    launch(run, {
      look: "button",
      size: BUTTON_SIZE,
      damage: 23,
      gravity: 0,
      x,
      y: y - foe.height / 2 + BUTTON_SIZE / 2,
      vx: 0,
      vy: 0,
      waits: BUTTON_WAITS,
    })
  }
}

/** Whatever stops her as she sews, no button hangs there that nobody pulls. */
export const dropButtons = (run: Run) => {
  run.shots = run.shots.filter(
    ({ look, vx, vy }) => look !== "button" || vx !== 0 || vy !== 0,
  )
}

const pullThread = ({ x, y }: Foe, { shots }: Run) => {
  for (const shot of shots) {
    if (shot.look !== "button" || shot.isFriendly) continue
    const [right, down] = [x - shot.x, y - 30 - shot.y]
    const far = Math.hypot(right, down) || 1
    shot.vx = (right / far) * BUTTON_SPEED
    shot.vy = (down / far) * BUTTON_SPEED
    // Long enough to see which way they are about to go.
    shot.waits = shot.age + PULL_STEPS
    shot.lasts = shot.waits + far / BUTTON_SPEED
  }
}

/** Two quills to each side, along the floor and over it. */
const spill = (foe: Foe, run: Run) => {
  for (const way of [-1, 1]) {
    for (const rise of [0, 0.62]) {
      launch(run, {
        look: "quill",
        size: 30,
        damage: 23,
        gravity: 0,
        x: foe.x + way * 120,
        y: foe.y - 24,
        vx: way * cosOf(rise) * QUILL_SPEED,
        vy: -sinOf(rise) * QUILL_SPEED,
      })
    }
  }
}

/** A tuft that hangs about where she has been. */
const shed = ({ x, y, height }: Foe, run: Run) =>
  launch(run, {
    look: "down",
    size: 34,
    damage: 16,
    gravity: 0,
    x,
    y: y - height / 2,
    vx: 0,
    vy: LINGERING_SPEED,
    waits: 10,
  })

/** Every honk shakes some down from the beams, to both sides of the hero. */
const shakeDown = (run: Run, { left, right, top }: Air) => {
  for (const aside of [-190, 150]) {
    launch(run, {
      look: "down",
      size: 34,
      damage: 16,
      gravity: 0,
      x: clamp(run.hero.x + aside, left + 20, right - 20),
      y: top + 34,
      vx: 0,
      vy: DOWN_SPEED,
    })
  }
}

/** Whatever down is still in the air goes with a honk. */
const blowDown = ({ facing }: Foe, { shots }: Run) => {
  for (const shot of shots) {
    if (shot.look === "down" && !shot.isFriendly) shot.vx = facing * BLOWN_SPEED
  }
}

/** She never begins one of these: they come over her. */
const fall = {
  windupSteps: 0,
  settledSteps: 0,
  gather() {},
  strike: () => true,
}

/** A fan of quills to where the hero is, with room between any two. */
const throwQuills = (foe: Foe, run: Run, count: number) => {
  const y = foe.y - foe.height / 2
  const from = foe.x + (foe.facing * foe.width) / 4
  const to = middleOf(run)
  const way = atan2Of(to.y - y, to.x - from)
  for (let i = 0; i < count; i += 1) {
    const turn = way + (i - (count - 1) / 2) * QUILL_SPREAD
    launch(run, {
      look: "quill",
      size: 30,
      damage: 23,
      gravity: 0,
      x: from,
      y: y + 15,
      vx: cosOf(turn) * QUILL_SPEED,
      vy: sinOf(turn) * QUILL_SPEED,
    })
  }
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Dives at the hero and slides on along the floor. Jump over her. */
  swoop: {
    windupSteps: 44,
    settledSteps: 16,
    restSteps: 34,
    choose(foe, run, air) {
      fromFarSide(foe, run, air)
      foe.aimY = air.floor
    },
    gather(foe, { hero }, air, left) {
      foe.aimX = hero.x
      // She comes just as low as the hero stands, on a platform too.
      if (hero.isGrounded) foe.aimY = hero.y
      const { x, y } = startOf(foe, air)
      arrive(foe, x, y, left)
    },
    strike(foe, run, air) {
      if (!follow(foe, air)) return false
      thud(foe, run)
      return true
    },
    rest: sink,
  },
  /** Her elastic pulls her back, tail first. Jump over her again, or cut it before. */
  recoil: {
    windupSteps: 36,
    settledSteps: 0,
    restSteps: 40,
    choose() {},
    gather(foe) {
      foe.vx = sinOf(foe.moodSteps * 0.9) * STRAINS
      foe.vy = (foe.aimY - foe.y) * 0.2
    },
    strike(foe, run, air) {
      if (!follow(foe, air)) return false
      thud(foe, run)
      return true
    },
    rest: sink,
  },
  /** Throws her quills in a fan. Cut them, or stand between. */
  quills: {
    windupSteps: 38,
    settledSteps: 10,
    restSteps: 26,
    choose: fromFarSide,
    gather(foe, { hero }, air, left) {
      const x = clamp(
        hero.x - foe.facing * QUILLS_AWAY,
        sideOf(air, 1),
        sideOf(air, -1),
      )
      arrive(foe, x, air.floor - QUILLS_FROM, left)
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps === 1) throwQuills(foe, run, QUILLS)
      if (isInFull(foe) && foe.moodSteps === VOLLEY_STEPS) {
        // The second goes between where the first went.
        throwQuills(foe, run, QUILLS - 1)
      }
      return foe.moodSteps >= (isInFull(foe) ? VOLLEY_STEPS : 1) + 14
    },
    rest(foe) {
      foe.vx = 0
      foe.vy = sinOf(foe.moodSteps / 11) * 1.2
    },
  },
  /** Spreads out over the hero, and drops flat. Run out from under her. */
  tuck: {
    windupSteps: 47,
    settledSteps: 18,
    restSteps: 44,
    gather(foe, { hero }, { left: wall, right, floor }, left) {
      const half = 165
      const x = clamp(hero.x, wall + half, right - half)
      const wanted = clamp((x - foe.x) * 0.3, -TUCK_FOLLOWS, TUCK_FOLLOWS)
      foe.vx += (wanted - foe.vx) * 0.45
      foe.vy = (floor - TUCK_FROM - foe.y) * (left <= 1 ? 1 : 2 / (left + 1))
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = Math.min(TUCK_SPEED, foe.vy + 2.4)
      if (!foe.isGrounded || foe.moodSteps < 3) return false
      thud(foe, run)
      // On her springs, what lies there flies up instead.
      if (isInFull(foe) && foe.idea !== "springs") spill(foe, run)
      return true
    },
    rest: sink,
  },
  /** Drops pillows on the hero as she follows it. Keep going. */
  pillows: {
    windupSteps: 36,
    settledSteps: 8,
    restSteps: 40,
    gather(foe, run, { floor }, left) {
      turnToHero(foe, run)
      arrive(foe, run.hero.x, floor - PILLOWS_FROM, left)
    },
    strike(foe, run) {
      const way = run.hero.x - foe.x
      foe.vx = clamp(way * 0.12, -PILLOW_FOLLOWS, PILLOW_FOLLOWS)
      foe.vy = 0
      if (foe.moodSteps % PILLOW_STEPS === 1) {
        launch(run, {
          look: "pillow",
          size: 64,
          damage: 23,
          gravity: 0.5,
          // She can't get over a corner, but it can be dropped into one.
          x: foe.x + clamp(way, -PILLOW_ASIDE, PILLOW_ASIDE),
          y: foe.y,
          vx: 0,
          vy: 3,
        })
      }
      return foe.moodSteps >= PILLOWS * PILLOW_STEPS
    },
    /** With so little left in her she drifts down like a feather. */
    rest(foe) {
      foe.vx = cosOf(foe.moodSteps / 13) * 5
      foe.vy = foe.isGrounded ? 0.5 : 5.8 + sinOf(foe.moodSteps / 6.5) * 2
      if (foe.isGrounded) foe.vx = 0
    },
  },
  /** Goes through the room as a needle does. Stand where the thread is high. */
  hem: {
    windupSteps: 42,
    settledSteps: 18,
    restSteps: 36,
    choose: fromFarSide,
    gather(foe, run, air, left) {
      foe.aimX = run.hero.x
      const { x, y } = startOf(foe, air)
      arrive(foe, x, y, left)
    },
    strike(foe, run, air) {
      const isOver = follow(foe, air)
      leaveButtons(foe, run, air)
      if (isOver) pullThread(foe, run)
      return isOver
    },
    rest: sink,
  },
  /** Honks along the floor, low or high, and waddles after whoever backs away. Jump the low ones, not the high, or strike one back. */
  honk: {
    windupSteps: 40,
    settledSteps: 12,
    restSteps: 30,
    choose: fromFarSide,
    gather(foe, { hero }, { left: wall, right, floor }, left) {
      const off = PLUMP.width / 2 + 8
      const x = hero.x - foe.facing * HONKS_AWAY
      arrive(foe, clamp(x, wall + off, right - off), floor, left)
    },
    strike(foe, run, air) {
      const { floor } = air
      const far = (run.hero.x - foe.x) * foe.facing - HONKS_NO_NEARER
      foe.vx = foe.facing * clamp(far * 0.05, 0, WADDLE_SPEED)
      foe.vy = 0.5
      if (
        foe.moodSteps % HONK_STEPS === 1 &&
        foe.moodSteps < HONKS * HONK_STEPS
      ) {
        // Never the same three times: `aimY` counts how often it was in a row.
        const isSame = Math.abs(foe.aimY) < 2 && draw(run, 2) === 0
        const was = Math.sign(foe.aimY) || (draw(run, 2) ? 1 : -1)
        foe.aimY = isSame ? foe.aimY + was : -was
        const x = foe.x + foe.facing * 90
        const y = floor - (foe.aimY > 0 ? HIGH_HONK : 0)
        launch(run, {
          look: "honk",
          size: HONK_SIZE,
          damage: 23,
          gravity: 0,
          x,
          y,
          vx: foe.facing * HONK_SPEED,
          vy: 0,
        })
        run.events.push({ type: "honk", x, y })
        blowDown(foe, run)
        if (isInFull(foe)) shakeDown(run, air)
      }
      return foe.moodSteps >= (HONKS - 1) * HONK_STEPS + 20
    },
    rest: sink,
  },
  /** Shakes her down out all over the room. Go where none falls, or cut it. */
  moult: {
    windupSteps: 38,
    settledSteps: 8,
    restSteps: 30,
    gather(foe, { hero }, { middle, floor }, left) {
      const x = clamp(middle, hero.x - MOULT_AWAY, hero.x + MOULT_AWAY)
      arrive(foe, x, floor - MOULT_FROM, left)
    },
    strike(foe, run, { left, right, top }) {
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps % DOWN_STEPS === 1) {
        // Every fourth is meant for the hero, so that it can't just stand there.
        const isAimed = foe.moodSteps % (DOWN_STEPS * 4) === 1
        const part = ((foe.moodSteps / DOWN_STEPS) * NEXT_DOWN) % 1
        const from = isAimed
          ? run.hero.x
          : left + part * (right - left) + draw(run, 60) - 30
        launch(run, {
          look: "down",
          size: 34,
          damage: 16,
          gravity: 0,
          x: clamp(from, left + 20, right - 20),
          y: top + 34,
          vx: 0,
          vy: isInFull(foe) ? LINGERING_SPEED : DOWN_SPEED,
        })
      }
      return foe.moodSteps >= MOULT_STEPS
    },
    rest: sink,
  },
  /** Bursts, and goes off like a balloon. Stand off the thread. */
  leak: {
    windupSteps: 44,
    settledSteps: 20,
    restSteps: 40,
    choose: fromFarSide,
    gather(foe, run, air, left) {
      const from = startOf(foe, air)
      const to = middleOf(run)
      // Steep enough to get about, and not so steep that she stays in one place.
      const right = Math.abs(to.x - from.x) || 1
      const down = clamp((to.y + 60 - from.y) / right, 0.55, 1.1)
      const long = Math.hypot(1, down)
      foe.aimX = foe.facing / long
      foe.aimY = down / long
      arrive(foe, from.x, from.y, left)
    },
    strike(foe, run, air) {
      if (isInFull(foe) && foe.moodSteps % SHEDS_EVERY === 0) shed(foe, run)
      return follow(foe, air)
    },
    rest: sink,
  },
  tangled: {
    ...fall,
    restSteps: 135,
    /** She gropes about under the linen. */
    rest(foe, run, air) {
      sink(foe, run, air)
      if (foe.isGrounded) foe.vx = sinOf(foe.moodSteps / 19) * 1.6
    },
  },
  /** Its thread cut, a needle falls. */
  snapped: { ...fall, restSteps: 125, rest: sink },
  stuffed: { ...fall, restSteps: 125, rest: sink },
  unstrung: { ...fall, restSteps: 56, rest: sink },
  batted: {
    ...fall,
    restSteps: 105,
    rest(foe, run, air) {
      if (foe.moodSteps < BATTED_STEPS) foe.vy = 0
      else sink(foe, run, air)
    },
  },
}
