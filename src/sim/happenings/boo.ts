import { giveGift } from "./gifts/give"
import type { Happening } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  go,
  hasJumped,
  isRead,
  isStruck,
  leave,
  recite,
  speak,
  tell,
  walk,
} from "./scene"

/** It gets ready for so long, and then listens for so long. */
const WINDUP = 58
const LISTENS = 75
const TRIES = [
  { cry: "Boo.", after: "Nothing? Not even a little hop?" },
  { cry: "BOO!", after: "I have a book about it. It says they jump." },
  { cry: "Boo? ... Please?", after: "" },
] as const
const FLIGHT = 9

export const boo: Happening = {
  title: "Boo, Again",
  needs: 8,
  open(_run, scene) {
    bring(scene, "pillowcase", scene.x, { does: "waits" })
    go(scene, "hello")
  },
  step(run, scene) {
    const { counts, part, steps } = scene
    const ghost = actor(scene, "pillowcase")
    const isRunning = part === "flees" || part === "jumped"
    if (!isRunning && isStruck(run, ghost)) {
      act(ghost, "flees")
      speak(run, scene, "pillowcase", "AAAH! Keep it! Keep the pillowcase!")
      tell(run, scene, "shrieks", ghost)
      go(scene, "flees")
      return
    }
    if (!isRunning) faceHero(ghost, run)
    if (part === "hello") {
      counts.try = 0
      if (
        !recite(run, scene, [
          ["pillowcase", "Stand there. No, there. Now be surprised."],
        ])
      )
        return
      act(ghost, "crouches")
      tell(run, scene, "windup", ghost)
      go(scene, "windup")
    } else if (part === "windup" && steps > WINDUP) {
      act(ghost, "boo")
      speak(run, scene, "pillowcase", TRIES[counts.try].cry)
      tell(run, scene, "boo", ghost)
      go(scene, "listens")
    } else if (part === "listens") {
      if (hasJumped(run)) {
        act(ghost, "beams")
        go(scene, "jumped")
        return
      }
      if (steps < LISTENS) return
      const { after } = TRIES[counts.try]
      counts.try += 1
      act(ghost, "droops")
      if (counts.try === TRIES.length) go(scene, "gives up")
      else {
        speak(run, scene, "pillowcase", after)
        go(scene, "thinks")
      }
    } else if (part === "thinks" && isRead(scene)) {
      act(ghost, "crouches")
      tell(run, scene, "windup", ghost)
      go(scene, "windup")
    } else if (part === "gives up") {
      if (
        !recite(run, scene, [
          ["pillowcase", "I'll practice on the umbrella stand."],
        ])
      )
        return
      leave(ghost)
      close(run, scene, "practices")
    } else if (part === "jumped") {
      const isDone = recite(run, scene, [
        ["pillowcase", "You jumped. You JUMPED!"],
        ["pillowcase", "Who else is there? Take me to who else is there!"],
      ])
      if (!isDone) return
      giveGift(run, "haunt")
      leave(ghost)
      close(run, scene, "jumped")
    } else if (part === "flees") {
      const isGone = walk(
        ghost,
        run.hero.x < ghost.x ? scene.right : scene.left,
        FLIGHT,
      )
      if (!isGone && steps < 90) return
      giveGift(run, "sheet")
      leave(ghost)
      close(run, scene, "fled")
    }
  },
}
