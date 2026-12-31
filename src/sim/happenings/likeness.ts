import { draw } from "@/src/sim/random"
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
  hasSwung,
  isRead,
  leave,
  recite,
  speak,
  tell,
} from "./scene"

/** What the canvas asks for, by number. */
export const POSES = ["jumps", "strikes", "stands"] as const
type Pose = (typeof POSES)[number]
const ROUNDS = 3
/** For so long it holds up each picture. */
const HOLDS = 210
/** Nobody is held to what they were doing already. */
const SETTLES = 26
const STANDS = 75
const WITHIN = 850
const ENOUGH = 2

const RIGHT = [
  "Yes! Nearly a person!",
  "Hold it! You can't hold it. Never mind!",
  "Chin! There is a chin!",
]
const WRONG = [
  "That's not ... No. It has character now.",
  "I'll call that a hat.",
  "An elbow? Two elbows?",
]

const doneIn = (
  run: Parameters<Happening["step"]>[0],
  still: number,
): Pose | null => {
  if (hasJumped(run)) return "jumps"
  if (hasSwung(run)) return "strikes"
  return still > STANDS ? "stands" : null
}

export const likeness: Happening = {
  title: "A Likeness",
  needs: 8,
  open(_run, scene) {
    bring(scene, "easel", scene.x)
    Object.assign(scene.counts, { round: 0, right: 0, wrong: 0, pose: -1 })
    go(scene, "asks")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const easel = actor(scene, "easel")
    faceHero(easel, run)
    if (part === "asks") {
      const isDone = recite(run, scene, [
        ["easel", "A face! At last, somebody with a face!"],
        ["easel", "Do as the picture does. And hold still while you do."],
      ])
      if (isDone) go(scene, "next")
    } else if (part === "next") {
      // Never the same one twice in a row.
      const other = draw(run.happenings, POSES.length - 1) + 1
      counts.pose =
        counts.pose < 0
          ? draw(run.happenings, POSES.length)
          : (counts.pose + other) % POSES.length
      act(easel, "holds")
      tell(run, scene, "pose", easel)
      go(scene, "holds")
    } else if (part === "holds") {
      if (steps <= SETTLES) return
      const still = Math.min(counts.still, steps - SETTLES)
      const isHere = Math.abs(run.hero.x - easel.x) < WITHIN
      const done = isHere ? doneIn(run, still) : null
      if (!done && steps < HOLDS) return
      const isRight = done === POSES[counts.pose]
      if (done) {
        counts[isRight ? "right" : "wrong"] += 1
        const words = isRight ? RIGHT : WRONG
        speak(run, scene, "easel", words[counts.round])
        tell(run, scene, isRight ? "right" : "wrong", easel)
      }
      act(easel, "paints")
      counts.round += 1
      go(scene, "paints")
    } else if (part === "paints" && steps > 60 && isRead(scene)) {
      if (counts.round < ROUNDS) return go(scene, "next")
      counts.pose = -1
      act(easel, "shows")
      const seen = counts.right + counts.wrong
      go(
        scene,
        seen === 0
          ? "nobody"
          : counts.right >= ENOUGH
            ? "flattering"
            : "frightful",
      )
    } else if (part === "nobody") {
      if (
        !recite(run, scene, [["easel", "Gone. I'll put in a bowl of fruit."]])
      )
        return
      leave(easel)
      close(run, scene, "left")
    } else if (part === "flattering" || part === "frightful") {
      counts.isGood = part === "flattering" ? 1 : 0
      const words =
        part === "flattering"
          ? "There. You look better than you do. Try to keep up with it."
          : "There. It's ... Good heavens. I'll hang it where the foes are."
      if (!recite(run, scene, [["easel", words]])) return
      giveGift(run, part)
      leave(easel)
      close(run, scene, part)
    }
  },
}
