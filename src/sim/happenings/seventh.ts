import { spillCake } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { giveGift } from "./gifts/give"
import type { Happening, Lore } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  go,
  isNear,
  isStruck,
  leaveAll,
  type Lines,
  recite,
  tell,
} from "./scene"

const CHAIR = 150
const WAITS = 900
const SITS = 36
/** So near to the chair is at the table. */
const AT_TABLE = 175
/** The song: so many notes, so far apart. */
const NOTES = 12
const NOTE_STEPS = 27
const BLOWS = 480

const hasSat = ({ came }: Lore) =>
  ["wished", "sat"].includes(came.seventh?.what ?? "")

const greeting = ({ happenings }: Run): Lines =>
  hasSat(happenings.lore)
    ? [
        ["bear", "Somebody came. I told you, Duck. Somebody always comes."],
        ["duck", "Quack."],
        ["bear", "It's the seventh again. We don't have an eighth."],
      ]
    : [
        ["bear", "You're late. It doesn't matter. We kept your chair."],
        ["duck", "Quack."],
        ["bear", "She went to find matches. She'll be right back."],
      ]

export const seventh: Happening = {
  title: "Somebody's Seventh",
  needs: 10,
  goesOn: hasSat,
  open(run, scene) {
    const { x } = scene
    // The empty chair is on the side that the hero comes from.
    const side = run.hero.x < x ? -1 : 1
    bring(scene, "cakeTable", x, { facing: 1 })
    bring(scene, "bear", x - side * 135, { facing: side as 1 | -1 })
    bring(scene, "duck", x - side * 245, { facing: side as 1 | -1 })
    bring(scene, "chair", x + side * CHAIR, { facing: -side as 1 | -1 })
    go(scene, "waits")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const table = actor(scene, "cakeTable")
    const chair = actor(scene, "chair")
    const bear = actor(scene, "bear")
    if (part === "waits" || part === "song") {
      if (isStruck(run, table, 90, 120)) {
        act(table, "smashed")
        spillCake(run, table.x, table.y - 80)
        spillCake(run, table.x, table.y - 80)
        tell(run, scene, "cake", { x: table.x, y: table.y - 80 })
        act(bear, "droops")
        go(scene, "eaten")
        return
      }
    }
    if (part === "waits") {
      faceHero(bear, run)
      recite(run, scene, greeting(run))
      if (isNear(run, chair, 58) && counts.still > SITS) {
        act(chair, "taken")
        act(bear, "sings")
        act(actor(scene, "duck"), "sings")
        scene.says = null
        go(scene, "song")
      } else if (steps > WAITS) go(scene, "nobody")
    } else if (part === "song") {
      if (!isNear(run, chair, AT_TABLE) && run.hero.isGrounded) {
        act(chair, "")
        act(bear, "")
        act(actor(scene, "duck"), "")
        go(scene, "nobody")
        return
      }
      if (steps % NOTE_STEPS === 1) {
        counts.note = Math.floor(steps / NOTE_STEPS)
        if (counts.note < NOTES) tell(run, scene, `note ${counts.note}`, bear)
      }
      if (steps > (NOTES + 1) * NOTE_STEPS) {
        act(table, "ready")
        go(scene, "blows")
      }
    } else if (part === "blows") {
      recite(run, scene, [
        ["bear", "Now the candle. One good swing. And don't tell us what."],
      ])
      if (steps > 20 && isStruck(run, table, 120, 150)) {
        act(table, "out")
        tell(run, scene, "blown", { x: table.x, y: table.y - 120 })
        giveGift(run, "wish")
        go(scene, "wished")
      } else if (steps > BLOWS) {
        act(table, "out")
        tell(run, scene, "blown", { x: table.x, y: table.y - 120 })
        go(scene, "sat")
      }
    } else if (part === "wished") {
      const isDone = recite(run, scene, [
        ["bear", "She always wished for the same thing."],
        ["bear", "I think it was you. Or somebody like you."],
      ])
      if (isDone) close(run, scene, "wished")
    } else if (part === "sat") {
      const isDone = recite(run, scene, [
        ["bear", "It went out by itself. It does that. Thank you for sitting."],
      ])
      if (isDone) close(run, scene, "sat")
    } else if (part === "eaten") {
      const isDone = recite(run, scene, [
        ["bear", "Oh."],
        ["bear", "Well. That is what it was for."],
      ])
      if (isDone) close(run, scene, "eaten")
    } else if (part === "nobody") {
      const isDone = recite(run, scene, [
        ["bear", "Next year, then. We'll keep the chair."],
      ])
      if (!isDone) return
      leaveAll(scene)
      close(run, scene, "left")
    }
  },
}
