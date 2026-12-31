import type { Run } from "@/src/sim/state"
import { draw } from "@/src/sim/random"
import { giveGift } from "./gifts/give"
import { boxOf, overlaps } from "@/src/sim/body"
import { scatterGold } from "@/src/sim/loot"
import type { Actor, Happening, Lore, Scene } from "./happening"
import {
  act,
  actor,
  boxOfActor,
  bring,
  close,
  faceHero,
  findActor,
  go,
  hasSwung,
  isNear,
  isStruck,
  leave,
  leaveAll,
  type Lines,
  recite,
  speak,
  tell,
  walk,
} from "./scene"

/** The mark is this far away from it, and it waits so long for the hero there. */
const PACES = 430
const WAITS = 720
const AT_MARK = 55
const STANDS = 22
/** Where the cloth is let go, how fast it falls, and for how long it holds its breath. */
const HIGH = 360
const FALLS = 3.1
const HOVERS = 16
const MOST_HOVERS = 45
/** It takes so many steps to the hero: time enough for the slowest weapon. */
const CHARGE_STEPS = 46
/** The second one is after the first. */
const SECOND_AFTER = 44
const PIN_WIDTH = 60
/** What the laundry of a cloth costs, and what a second win brings. */
const LAUNDRY = 15
const PURSE = 45

const isAgain = (lore: Lore) =>
  ["won", "lost"].includes(lore.came.theGlove?.what ?? "")

const greeting = (run: Run, scene: Scene): Lines => {
  if (scene.counts.again === 0) {
    return [
      ["glove", "You! You looked at me. I demand satisfaction."],
      ["glove", "Take your mark. Or take your leave."],
    ]
  }
  const { lore } = run.happenings
  const who = lore.came.theGlove?.who ?? "Somebody"
  return [
    scene.counts.hadWon
      ? ["glove", `${who} was lucky. This time I have brought my right hand.`]
      : [
          "glove",
          `As I told ${who}: one should bring a friend. I brought mine.`,
        ],
    ["rightGlove", "Hello. I'm so sorry about this."],
  ]
}

const lose = (run: Run, scene: Scene, words: string) => {
  const cost = Math.min(run.gold, LAUNDRY)
  run.gold -= cost
  tell(run, scene, "touched", run.hero, { gold: -cost })
  act(actor(scene, "glove"), "bows")
  speak(run, scene, "glove", words)
  scene.counts.hasWon = 0
  go(scene, "after")
}

const win = (run: Run, scene: Scene) => {
  scene.counts.hasWon = 1
  speak(
    run,
    scene,
    "glove",
    scene.counts.again
      ? "Both of us! Magnificent. I hate it."
      : "A hit! Oh, well struck. I shall deny it.",
  )
  go(scene, "after")
}

/** One of them runs at the hero. Tells whether that is over. */
const charge = (run: Run, scene: Scene, one: Actor): boolean => {
  if (one.does === "struck") return true
  if (one.does !== "charges") {
    act(one, "charges")
    faceHero(one, run)
    one.facing = run.hero.x < one.x ? -1 : 1
    tell(run, scene, "charges", one)
  }
  if (isStruck(run, one, PIN_WIDTH)) {
    act(one, "struck")
    tell(run, scene, "parried", { x: one.x, y: one.y - 50 })
    return true
  }
  const { counts } = scene
  one.x += one.facing * (counts.pace ?? 1)
  if (overlaps(boxOfActor(one, PIN_WIDTH, 80), boxOf(run.hero))) {
    lose(run, scene, "Touch! ... The laundry of the cloth is fifteen.")
  } else if (one.x < scene.left || one.x > scene.right) {
    lose(
      run,
      scene,
      "Over me? One does not jump in a duel! The laundry, please.",
    )
  }
  return false
}

export const theGlove: Happening = {
  title: "A Matter of Honor",
  needs: 12,
  goesOn: isAgain,
  open(run, scene) {
    const { left, right } = scene
    const { hero, happenings } = run
    // It stands at the far end from the hero, who has the longer way back.
    const side = hero.x < (left + right) / 2 ? 1 : -1
    const from = side > 0 ? right - 70 : left + 70
    scene.counts.again = isAgain(happenings.lore) ? 1 : 0
    scene.counts.hadWon = happenings.lore.came.theGlove?.what === "won" ? 1 : 0
    scene.counts.hasWon = 0
    bring(scene, "glove", from, { facing: -side as 1 | -1 })
    const mark = Math.max(left + 60, Math.min(right - 60, from - side * PACES))
    bring(scene, "mark", mark)
    if (scene.counts.again) {
      const other = mark - side * PACES
      const isBehind = other > left + 40 && other < right - 40
      bring(scene, "rightGlove", isBehind ? other : from - side * 90)
    }
    go(scene, "asks")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const glove = actor(scene, "glove")
    const second = findActor(scene, "rightGlove")
    const mark = actor(scene, "mark")
    if (part === "asks") {
      for (const one of [glove, second]) if (one) faceHero(one, run)
      recite(run, scene, greeting(run, scene))
      if (isNear(run, mark, AT_MARK) && counts.still > STANDS) {
        speak(run, scene, "glove", "Strike when the cloth lands. Not before.")
        act(glove, "guards")
        if (second) act(second, "guards")
        go(scene, "ready")
      } else if (steps > WAITS) {
        speak(
          run,
          scene,
          "glove",
          "Busy? Everybody is busy. Nobody is satisfied.",
        )
        go(scene, "declined")
      }
    } else if (part === "declined" && steps > 130) {
      leaveAll(scene)
      close(run, scene, "declined")
    } else if (part === "ready" && steps > 90) {
      const x = (glove.x + run.hero.x) / 2
      bring(scene, "cloth", x, { y: scene.y - HIGH, wasY: scene.y - HIGH })
      counts.hover = HOVERS + draw(run.happenings, MOST_HOVERS)
      counts.hoverAt = HIGH * (0.2 + draw(run.happenings, 40) / 100)
      tell(run, scene, "cloth", { x, y: scene.y - HIGH })
      go(scene, "cloth")
    } else if (part === "cloth") {
      const cloth = actor(scene, "cloth")
      if (hasSwung(run)) {
        act(cloth, "lies")
        lose(run, scene, "Before the cloth! Shocking. Fifteen for the laundry.")
        return
      }
      const over = scene.y - cloth.y
      const isHovering = over < counts.hoverAt && counts.hover > 0
      if (isHovering) counts.hover -= 1
      cloth.y = Math.min(scene.y, cloth.y + (isHovering ? -0.3 : FALLS))
      if (cloth.y < scene.y) return
      act(cloth, "lies")
      tell(run, scene, "landed", cloth)
      counts.pace = Math.max(7, Math.abs(run.hero.x - glove.x) / CHARGE_STEPS)
      go(scene, "charge")
    } else if (part === "charge") {
      const isDone = charge(run, scene, glove)
      if (scene.part !== "charge") return
      const isSecondDone =
        !second || (steps > SECOND_AFTER && charge(run, scene, second))
      if (scene.part !== "charge") return
      if (isDone && isSecondDone) win(run, scene)
    } else if (part === "after" && steps > 150) {
      const isWon = counts.hasWon === 1
      if (isWon) giveGift(run, "honour")
      if (isWon && counts.again) {
        scatterGold(run, PURSE, glove.x, glove.y - 60)
        tell(run, scene, "spills", glove, { gold: PURSE })
      }
      leaveAll(scene)
      leave(mark)
      close(run, scene, isWon ? "won" : "lost")
    }
    // Whoever was struck goes a little way through the air.
    for (const one of [glove, second]) {
      if (one?.does === "struck" && one.steps < 14) {
        walk(one, one.x + run.hero.facing * 20, 7)
      }
    }
  },
}
