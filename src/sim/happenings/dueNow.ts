import { giveGift } from "./gifts/give"
import type { Happening } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  go,
  isNear,
  isStruck,
  leave,
  recite,
  speak,
  tell,
} from "./scene"
import { breakPig } from "./pig"

const WAITS = 700
const WITHIN = 95
const STANDS = 40

/** What an earlier heir has borrowed. */
export const dueNow: Happening = {
  title: "The Pig Remembers",
  needs: 8,
  isCalled: ({ debt }) => debt > 0,
  open(run, scene) {
    bring(scene, "pig", scene.x)
    scene.counts.owes = run.happenings.lore.debt
    go(scene, "asks")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const { lore } = run.happenings
    const pig = actor(scene, "pig")
    if (part === "asks") {
      faceHero(pig, run)
      recite(run, scene, [
        [
          "pig",
          `You have ${lore.debtor || "somebody"}'s nose. And the ${counts.owes} gold that goes with it.`,
        ],
        ["pig", "Stand by me, and we call it even. No hurry. I have hooves."],
      ])
      if (isStruck(run, pig)) {
        lore.debt = 0
        breakPig(run, scene, pig)
        close(run, scene, "smashed")
      } else if (
        isNear(run, pig, WITHIN) &&
        counts.still > STANDS &&
        !counts.asked
      ) {
        if (run.gold < counts.owes) {
          counts.asked = 1
          speak(
            run,
            scene,
            "pig",
            "Not enough? Then I'll walk with you. It adds up.",
          )
          lore.debt = 0
          giveGift(run, "debt", { owes: counts.owes })
          act(pig, "bows")
          go(scene, "walks along")
          return
        }
        run.gold -= counts.owes
        lore.debt = 0
        tell(run, scene, "paid", pig, { gold: -counts.owes })
        act(pig, "bows")
        speak(
          run,
          scene,
          "pig",
          "Paid! For somebody else! I shall tell everybody.",
        )
        go(scene, "paid")
      } else if (steps > WAITS) {
        speak(run, scene, "pig", "It will keep. It always keeps.")
        go(scene, "put off")
      }
    } else if (steps > 130) {
      if (part === "paid") giveGift(run, "credit")
      leave(pig)
      close(run, scene, part)
    }
  },
}
