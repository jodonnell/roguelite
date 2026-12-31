import { giveGift } from "./gifts/give"
import type { Happening } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  go,
  hasSwung,
  leaveAll,
  leave,
  recite,
  speak,
  tell,
} from "./scene"

/** For so long everybody looks at the hero. */
const SILENCE = 270
/** Whoever is farther away than this isn't asked. */
const HEARD_WITHIN = 800

export const speakNow: Happening = {
  title: "Speak Now",
  needs: 9,
  open(_run, scene) {
    const { x } = scene
    bring(scene, "vicar", x, { facing: -1 })
    bring(scene, "salt", x - 105, { facing: 1 })
    bring(scene, "pepper", x + 105, { facing: -1 })
    go(scene, "vows")
  },
  step(run, scene) {
    const { part, steps, actors } = scene
    if (part === "vows") {
      const isDone = recite(run, scene, [
        ["vicar", "Dearly beloved. And you, at the back."],
        ["vicar", "Do you, Salt, take Pepper, in soup and in stew?"],
        ["salt", "I suppose. We do come as a set."],
        ["pepper", "ACHOO. I do."],
        ["vicar", "If anybody objects, let them strike now."],
      ])
      if (!isDone) return
      scene.says = null
      for (const one of actors) act(one, "looks")
      tell(run, scene, "silence", scene)
      go(scene, "silence")
    } else if (part === "silence") {
      for (const one of actors) faceHero(one, run)
      const isHere = Math.abs(run.hero.x - scene.x) < HEARD_WITHIN
      if (isHere && hasSwung(run)) {
        act(actor(scene, "salt"), "beams")
        act(actor(scene, "pepper"), "droops")
        act(actor(scene, "vicar"), "beams")
        tell(run, scene, "objection", scene)
        go(scene, "objects")
      } else if (steps > SILENCE) {
        act(actor(scene, "salt"), "")
        act(actor(scene, "pepper"), "beams")
        act(actor(scene, "vicar"), "")
        go(scene, "wed")
      } else if (steps === SILENCE - 100) {
        speak(run, scene, "pepper", "... choo.")
      }
    } else if (part === "objects") {
      const isDone = recite(run, scene, [
        ["vicar", "An objection! Eleven years, and at last an objection!"],
        ["salt", "Oh, thank goodness. Is there room on your shoulder?"],
        ["pepper", "Achoo. That is fair."],
      ])
      if (!isDone) return
      giveGift(run, "pinch")
      leaveAll(scene)
      close(run, scene, "objected")
    } else if (part === "wed") {
      const isDone = recite(run, scene, [
        ["vicar", "Nobody. There never is. Then you are seasoned."],
        ["salt", "Well. Somebody has to come to dinner. We'll write to you."],
      ])
      if (!isDone) return
      const isGuest = Math.abs(run.hero.x - scene.x) < HEARD_WITHIN
      if (isGuest) giveGift(run, "notes")
      tell(run, scene, "wed", scene)
      leave(...actors)
      close(run, scene, "wed")
    }
  },
}
