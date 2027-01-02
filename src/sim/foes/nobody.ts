import { overlaps } from "@/src/sim/body"
import {
  boxOfLamp,
  RAIL_BRAKES,
  reachOf,
} from "@/src/sim/furniture/nobodysLamp"
import { setState } from "@/src/sim/furniture/piece"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/heirs"
import { hurtFoe } from "@/src/sim/hurt"
import { pick } from "@/src/sim/random"
import { opened, openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, keepSafe, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"
import { ATTACKS, isKind, LAST_SIGN, moveHand, STARTS } from "./nobodyAttacks"
import {
  antic,
  boxOfCoat,
  CHEST,
  hollowOf,
  isSeen,
  lampIn,
  type Light,
  partsOf,
  setHollow,
} from "./nobodyMind"
import { reshape } from "./nobodyShape"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  idleSteps: number
  /** What comes first, one after the other. */
  fresh: readonly string[]
  /** Then come any of these. */
  attacks: readonly string[]
  /** How often he slaps in a row. */
  slaps: number
}>

const HEALTH = 1350
/** So long nothing is to be seen but his eyes, if nobody comes near. */
export const WAKE_STEPS = 190
const SKIPS_AFTER = 260
/** As far as any room goes. */
const EVERYWHERE = 9000
/** So high over his feet his hat begins. */
const HEAD = 376
const CRACK_STEPS = 96
/** So far into the last of them the lamp is gone, and that takes him a moment. */
export const GULPS_AT = 72
/** What he has been in the dark for, before light on his face takes him by surprise. */
const DARK_STEPS = 45
const CAUGHT_STEPS = 82
/** It is as long again until whoever sent the lamp is there, but no longer than this. */
const WAITS_WITHIN = 330
const WAITS_MOST = 130
/** Before his eyes, as he cowers. */
const FACE = { aside: 44, over: 252 }
/** So long after that he looks out for the lamp. */
const WARY_STEPS = 110
/** The lamp in his face: this many blows of the hero at once. */
const IN_HIS_FACE = 2.5
/** The lamp is near enough to the hero to have it touched. */
const NEAR_LIGHT = 190
/** It may lie there for so long before he comes for it. */
const LEAVES_IT = 70

/** So far from himself he holds the lamp, and so far before whoever he looks at. */
const ARM = 170
const BEFORE = 120

const PHASES: readonly Phase[] = [
  {
    from: 1,
    idleSteps: 26,
    fresh: ["slap", "sweep", "slap"],
    attacks: ["slap", "sweep", "slap"],
    slaps: 1,
  },
  // He takes it off its rail, and goes to look for whoever has done that.
  {
    from: 0.72,
    idleSteps: 14,
    fresh: ["slap", "slap", "sweep"],
    attacks: ["slap", "sweep", "slap"],
    slaps: 2,
  },
  // He swallows it, and there he is.
  {
    from: 0.36,
    idleSteps: 24,
    fresh: ["clap", "slap", "sweep", "clap"],
    attacks: ["clap", "slap", "sweep", "clap", "slap"],
    slaps: 3,
  },
]

const EDGE = 290
/** With the lamp in his glove he keeps so far from the hero, */
const FAR = 560
/** and with the lamp in him so far that neither hides the other. */
const ASIDE = 230
/** Where he would like to be: far from the light, or before the hero once he has it. */
const placeFor = (foe: Foe, run: Run): number => {
  const { hero } = run
  const lamp = lampIn(run)
  const clamped = (x: number) =>
    Math.max(EDGE, Math.min(SCREEN_WIDTH - EDGE, x))
  const beside = (far: number) => {
    const side = foe.x < hero.x ? -1 : 1
    const x = hero.x + side * far
    return x === clamped(x) ? x : clamped(hero.x - side * far)
  }
  if (foe.cracks === 2) return beside(ASIDE)
  if (foe.cracks === 1) return beside(FAR)
  const at = lamp?.x ?? SCREEN_WIDTH / 2
  const isLeft = Math.abs(foe.x - at) > 420 ? foe.x < at : at > SCREEN_WIDTH / 2
  return isLeft ? EDGE + 40 : SCREEN_WIDTH - EDGE - 40
}

const glide = (foe: Foe, run: Run) => {
  const isLit = isSeen(foe)
  const top = foe.cracks === 2 ? 3.4 : isLit ? 4.5 : 9
  const far = placeFor(foe, run) - foe.x
  const wanted = Math.max(-top, Math.min(top, far * 0.06))
  foe.vx += (wanted - foe.vx) * 0.12
}

/** A glove that has slapped lies there for so long, and can be struck. */
const GLOVE_LIES = 26
const HANGS = [
  { x: -172, y: -214 },
  { x: 172, y: -214 },
] as const
/** He holds on to his hat as he leans far back, and then goes along with the blow. */
const HAT = { back: 92, along: 62, over: 400, down: 352 }
const hatOf = (foe: Foe) => {
  const { way } = hollowOf(foe)
  const isOn = foe.mood === "strike"
  const left = ATTACKS.sweep.windupSteps - foe.moodSteps
  return {
    x: foe.x + way * (isOn ? HAT.along : -HAT.back),
    y: foe.y - (isOn || left < LAST_SIGN ? HAT.down : HAT.over),
  }
}
/** Gloves that have nothing to do float beside him. One may have the lamp. */
const restHands = (foe: Foe, run: Run) => {
  const lamp = lampIn(run)
  const { hand } = hollowOf(foe)
  const isBusy = foe.mood === "windup" || foe.mood === "strike"
  for (const i of [0, 1] as const) {
    if (lamp?.state === "held" && i === 0) continue
    if (
      isBusy &&
      (i === hand || foe.attack === "clap" || foe.attack === "fetch")
    )
      continue
    // Once he has started, as it goes past his eyes.
    const isSwinging = foe.mood === "strike" || foe.moodSteps > STARTS
    if (isBusy && foe.attack === "sweep" && isSwinging) {
      moveHand(foe, i, hatOf(foe), 30)
      continue
    }
    // What has just struck lies there for a moment.
    const lies = foe.attack === "slap" ? GLOVE_LIES : 12
    if (foe.mood === "rest" && foe.moodSteps < lies && foe.attack !== "caught")
      continue
    moveHand(foe, i, { x: foe.x + HANGS[i].x, y: foe.y + HANGS[i].y }, 24)
  }
}

/** He holds the lamp before him, and looks for the hero with it. */
const carry = (foe: Foe, run: Run) => {
  const lamp = lampIn(run)
  if (lamp?.state === "inside") {
    const isAwake = foe.mood === "windup" || foe.mood === "strike"
    lamp.turn += ((isAwake ? 1 : 0) - lamp.turn) * (isAwake ? 0.07 : 0.11)
    Object.assign(lamp, { x: foe.x, y: foe.y - CHEST })
  }
  if (lamp?.state !== "held") return
  const way = foe.x < run.hero.x ? 1 : -1
  const far = Math.max(ARM, Math.abs(run.hero.x - foe.x) - BEFORE)
  const to = { x: foe.x + way * far, y: foe.y - 265 }
  if (foe.attack !== "crack") moveHand(foe, 0, to, 9)
  const [{ x, y }] = hollowOf(foe).hands
  Object.assign(lamp, { x, y: y + 88, turn: foe.vx * 0.02 })
}

/** What of the room is lit. Anywhere but under his bed, there is light enough. */
const lightIn = (foe: Foe, run: Run): Light | null => {
  const lamp = lampIn(run)
  if (!lamp) return { x: foe.x, y: foe.y, reach: EVERYWHERE }
  if (foe.attack === "wake") return null
  return { x: lamp.x, y: lamp.y, reach: reachOf(lamp) }
}

const lookAround = (foe: Foe, run: Run) => {
  reshape(foe)
  setHollow(foe, {
    light: lightIn(foe, run),
    unseen: isSeen(foe) ? 0 : hollowOf(foe).unseen + 1,
    wary: Math.max(0, hollowOf(foe).wary - 1),
  })
  // Where he isn't, nothing meets him.
  if (partsOf(foe).length === 0) foe.safeSteps = Math.max(foe.safeSteps, 1)
}

const wake = (foe: Foe, run: Run) => {
  keepSafe(foe)
  const { came } = hollowOf(foe)
  const isNear = Math.abs(run.hero.x - came) > SKIPS_AFTER
  if ((isNear || lampIn(run)?.vx) && foe.moodSteps < WAKE_STEPS)
    foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes", { x: foe.x, y: foe.y - HEAD })
  foe.attack = "ready"
  setMood(foe, "idle")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  setHollow(foe, { left: 0 })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, `page ${foe.cracks}`, { x: foe.x, y: foe.y - HEAD })
}

/** Between two pages he goes for the lamp, and nobody can keep him from it. */
const stepCrack = (foe: Foe, run: Run) => {
  keepSafe(foe)
  foe.vx *= 0.9
  const lamp = lampIn(run)
  if (!lamp || lamp.state === "inside") return
  const half = CRACK_STEPS / 2
  if (foe.moodSteps < half) {
    if (lamp.state !== "held")
      moveHand(foe, 0, { x: lamp.x, y: lamp.y - 88 }, 60)
    if (foe.moodSteps > half - 2) setState(lamp, "held")
  } else {
    setState(lamp, "held")
    // Over his open collar first, and then into it.
    const isIn = foe.moodSteps >= GULPS_AT - 10
    const to =
      foe.cracks === 2
        ? { x: foe.x, y: foe.y - (isIn ? 420 : 530) }
        : { x: foe.x + (foe.x < run.hero.x ? ARM : -ARM), y: foe.y - HEAD }
    moveHand(foe, 0, to, 40)
  }
  if (foe.cracks === 2 && foe.moodSteps >= GULPS_AT) {
    setState(lamp, "inside")
    antic(foe, run, "swallows", { x: foe.x, y: foe.y - CHEST })
  }
}

/** Light falls on his face. He isn't used to being looked at. */
const catchIn = (foe: Foe, run: Run, isStruck: boolean) => {
  foe.attack = "caught"
  setMood(foe, "rest")
  setHollow(foe, { unseen: 0, left: 0, waited: 0 })
  if (isStruck) setHollow(foe, { wary: CAUGHT_STEPS + WARY_STEPS })
  antic(foe, run, isStruck ? "in his face" : "caught", {
    x: foe.x,
    y: foe.y - HEAD,
  })
}

const feelLight = (foe: Foe, run: Run) => {
  if (foe.cracks === 2 || foe.attack === "crack") return
  const lamp = lampIn(run)
  const isFlying = lamp?.state === "loose" && Math.abs(lamp.vx) > 5
  if (lamp && isFlying && overlaps(boxOfLamp(lamp), boxOfCoat(foe))) {
    const way = lamp.vx > 0 ? 1 : -1
    // His hands are there, so it falls down before him.
    const isWary = hollowOf(foe).wary > 0
    if (isWary && foe.attack === "caught") {
      lamp.vx *= -0.35
      return
    }
    if (isWary) {
      setState(lamp, "held")
      antic(foe, run, "takes", lamp)
      return
    }
    lamp.vx *= -0.35
    foe.safeSteps = 0
    // He didn't see it coming, so knives that want a back go deep too.
    const { damage: plain, edge } = ownStats(run)
    const damage = plain * edge * IN_HIS_FACE
    hurtFoe(run, foe, damage, way, { isMighty: true, push: 0 })
    if (foe.health > 0) catchIn(foe, run, true)
    return
  }
  const { unseen } = hollowOf(foe)
  if (isSeen(foe) && unseen > DARK_STEPS) catchIn(foe, run, false)
}

const chooseAttack = (foe: Foe, run: Run, { fresh, attacks, slaps }: Phase) => {
  const lamp = lampIn(run)
  if (foe.cracks === 0 && lamp && Math.abs(lamp.x - run.hero.x) > NEAR_LIGHT)
    return "shove"
  if (lamp?.state === "loose" && lamp.steps > LEAVES_IT) return "fetch"
  const next = opened(foe, run, fresh)[foe.turns] ?? pick(run, attacks)
  foe.turns += 1
  if (next === "slap") setHollow(foe, { left: slaps })
  return next
}

/** Which glove does it: the one that hasn't the lamp, or else the one that is nearer. */
const handFor = (foe: Foe, run: Run, attack: string): 0 | 1 => {
  if (attack === "fetch") return 0
  if (foe.cracks === 1) return 1
  const { hero } = run
  // To wipe it has to go to the far wall, and to send the lamp off behind that.
  if (attack === "sweep") return hero.x < SCREEN_WIDTH / 2 ? 1 : 0
  if (attack === "shove") return hero.x < (lampIn(run)?.x ?? foe.x) ? 1 : 0
  const [left, right] = hollowOf(foe).hands
  return Math.abs(left.x - hero.x) < Math.abs(right.x - hero.x) ? 0 : 1
}

const begin = (foe: Foe, run: Run, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
  turnToHero(foe, run)
  setHollow(foe, { hand: handFor(foe, run, attack) })
}

/** What comes right after that, if anything does. */
const goOn = (foe: Foe, run: Run): string | null => {
  if (foe.attack === "shove") {
    const opening = openingOf(foe, run)
    if (!opening) return "slap"
    foe.turns += 1
    return opening
  }
  if (foe.attack !== "slap") return null
  const left = hollowOf(foe).left - 1
  setHollow(foe, { left })
  if (left <= 0) return null
  // The other glove takes its turn, if it is free.
  return lampIn(run)?.state === "loose" ? null : "slap"
}

/** He snatches his glove away from whoever strikes it, and the lamp comes along. */
const snatch = (foe: Foe, run: Run) => {
  const lamp = lampIn(run)
  if (foe.attack !== "slap" || foe.mood !== "rest") return
  // On its rail it goes wherever it is pulled. A lit face needs no more light.
  if (lamp?.state !== "" || isSeen(foe)) return
  const far = foe.x - lamp.x
  const speed = Math.abs(far) * (1 - RAIL_BRAKES) + 1
  lamp.vx = Math.sign(far) * speed
  antic(foe, run, "shoves", lamp)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.attack) {
    const y = foe.y + HANGS[0].y
    setHollow(foe, {
      came: run.hero.x,
      hands: [
        { x: foe.x + HANGS[0].x, y },
        { x: foe.x + HANGS[1].x, y },
      ],
    })
    foe.attack = "wake"
  }
  foe.vy = 0
  if (foe.attack === "wake") {
    wake(foe, run)
    lookAround(foe, run)
    return
  }
  const next = PHASES.at(foe.cracks + 1)
  if (next && foe.health <= next.from * HEALTH) crack(foe, run)
  feelLight(foe, run)
  if (foe.health <= 0) return
  const phase = PHASES[foe.cracks]
  const attack = ATTACKS[foe.attack]
  switch (foe.mood) {
    case "idle":
      if (foe.attack === "crack") {
        stepCrack(foe, run)
        if (foe.moodSteps < CRACK_STEPS) break
        foe.attack = "ready"
      }
      glide(foe, run)
      turnToHero(foe, run)
      if (foe.moodSteps < phase.idleSteps) break
      begin(foe, run, chooseAttack(foe, run, phase))
      break
    case "windup": {
      glide(foe, run)
      const left = attack.windupSteps - foe.moodSteps
      attack.aim(foe, run, left)
      if (left <= 0) setMood(foe, "strike")
      break
    }
    case "strike":
      foe.vx *= 0.85
      if (attack.strike(foe, run)) setMood(foe, "rest")
      break
    case "rest": {
      foe.vx *= 0.85
      if (foe.attack === "caught") {
        // He can't bear to be looked at, so his back is there to be struck.
        foe.facing = run.hero.x < foe.x ? 1 : -1
        moveHand(foe, 0, { x: foe.x - FACE.aside, y: foe.y - FACE.over }, 50)
        moveHand(foe, 1, { x: foe.x + FACE.aside, y: foe.y - FACE.over }, 50)
        const isComing = Math.abs(run.hero.x - foe.x) > WAITS_WITHIN
        const { waited, wary } = hollowOf(foe)
        if (isComing && waited < WAITS_MOST && foe.moodSteps > 0) {
          foe.moodSteps -= 1
          setHollow(foe, { waited: waited + 1, wary: wary && wary + 1 })
        }
        if (foe.moodSteps < CAUGHT_STEPS) break
      } else {
        const rests = foe.attack in ATTACKS ? attack.restSteps : 0
        if (foe.moodSteps < rests) break
        const more = goOn(foe, run)
        if (more) {
          begin(foe, run, more)
          break
        }
      }
      foe.attack = "ready"
      setMood(foe, "idle")
      break
    }
  }
  if (foe.attack !== "caught") restHands(foe, run)
  carry(foe, run)
  lookAround(foe, run)
}

/**
 * A boss whom nobody speaks of. "Nobody is under the bed," the castle was told each
 * night, when it was small. So he was. He is there only as far as light falls on him:
 * nothing touches him in the dark, and nor does he touch anybody there.
 */
export const nobody: FoeKind = {
  name: "Nobody",
  mark: "N",
  width: 200,
  height: 376,
  health: HEALTH,
  weight: 100,
  touch: 19,
  gold: 300,
  isBoss: true,
  isSecret: true,
  flies: true,
  isHollow: true,
  parts: partsOf,
  isHarmless: (foe) => foe.mood !== "strike" || isKind(foe),
  isBodyHarmless: () => true,
  // Once he has swallowed the lamp he is always seen, and only ever stops for breath.
  opening(foe) {
    const { mood, attack, moodSteps, cracks } = foe
    if (mood !== "rest") return null
    if (attack === "caught")
      return opensFor(CAUGHT_STEPS - moodSteps, CAUGHT_STEPS)
    if (cracks < 2 || (attack === "slap" && hollowOf(foe).left > 1)) return null
    const steps = ATTACKS[attack]?.restSteps ?? 0
    return opensFor(steps - moodSteps, steps)
  },
  feels: snatch,
  act,
}
