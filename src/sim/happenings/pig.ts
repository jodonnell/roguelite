import { giveGift } from "./gifts/give"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import type { Actor, Happening, Scene } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  findActor,
  go,
  isNear,
  isStruck,
  leave,
  recite,
  speak,
  tell,
} from "./scene"
import { firstNameOf } from "@/src/sim/folk/memory"

const LOAN = 50
const OWED = 65
/** What is in it. */
const SAVINGS = 90
const WAITS = 900
const WITHIN = 48
/** Whoever only runs past doesn't borrow anything. */
const TAKES = 20
/** The heap is this far from it: whoever goes for the pig isn't in it. */
const ASIDE = 200

/** All that it had is on the floor, and nobody lends to the hero any more. */
export const breakPig = (run: Run, scene: Scene, pig: Actor) => {
  act(pig, "broken")
  scatterGold(run, SAVINGS, pig.x, pig.y - 50)
  tell(run, scene, "smashed", { x: pig.x, y: pig.y - 45 }, { gold: SAVINGS })
  giveGift(run, "wanted")
}

export const pig: Happening = {
  title: "The Pig Who Lends",
  needs: 8,
  // One thing after the other: first what is owed.
  isFor: ({ happenings }) => happenings.lore.debt === 0,
  open(run, scene) {
    const side = run.hero.x < scene.x ? 1 : -1
    bring(scene, "pig", scene.x + side * 50, { facing: -side as 1 | -1 })
    bring(scene, "heap", scene.x + side * 50 - side * ASIDE)
    go(scene, "asks")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const pig = actor(scene, "pig")
    if (part === "asks") {
      faceHero(pig, run)
      recite(run, scene, [
        ["pig", `Fifty now. Sixty-five later. Everybody likes later.`],
        ["pig", "Just step into it. No signature. I know your family."],
      ])
      if (isStruck(run, pig)) {
        breakPig(run, scene, pig)
        leave(findActor(scene, "heap"))
        close(run, scene, "smashed")
        return
      }
      const heap = actor(scene, "heap")
      counts.on = isNear(run, heap, WITHIN) ? (counts.on ?? 0) + 1 : 0
      if (counts.on > TAKES) {
        run.gold += LOAN
        tell(run, scene, "lent", heap, { gold: LOAN })
        leave(heap)
        act(pig, "bows")
        speak(run, scene, "pig", "A pleasure. I'll walk with you. I always do.")
        run.happenings.lore.debtor = firstNameOf(run.heir)
        giveGift(run, "debt", { owes: OWED })
        go(scene, "lent")
      } else if (steps > WAITS) {
        speak(run, scene, "pig", "Nobody short of money? In this castle?")
        go(scene, "declined")
      }
    } else if (steps > 120) {
      leave(pig, findActor(scene, "heap"))
      close(run, scene, part)
    }
  },
}
