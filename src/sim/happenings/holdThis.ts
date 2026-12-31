import type { Run } from "@/src/sim/state"
import { giveGift, heal } from "./gifts/give"
import type { Happening, Lore } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  findActor,
  go,
  isNear,
  isStruck,
  leave,
  type Lines,
  recite,
  speak,
  tell,
  walk,
} from "./scene"

const RUNS = 6.5
const WAITS = 840
/** How near and how long one has to stand to pick it up. */
const WITHIN = 62
const LIFTS = 26
/** What is left of it for whoever knocks it open. */
const SPILT = 12
/** A better one, for a family that has held one before. */
const TRUSTED = 65

const isKnown = (lore: Lore) =>
  ["held", "opened"].includes(lore.came.holdThis?.what ?? "")

const greeting = ({ happenings }: Run): Lines => {
  const { what, who } = happenings.lore.came.holdThis ?? {}
  if (what === "held") {
    return [
      [
        "hatstand",
        `${who} held one for me. Held it beautifully! Here. One moment.`,
      ],
    ]
  }
  if (what === "opened") {
    return [
      [
        "hatstand",
        `${who} opened the last one. This one has a lock. One moment.`,
      ],
    ]
  }
  return [["hatstand", "Would you hold this? One moment. I'll be right back."]]
}

export const holdThis: Happening = {
  title: "Hold This",
  needs: 9,
  goesOn: isKnown,
  open(run, scene) {
    const { left, right, x } = scene
    const isFromLeft = run.hero.x > x
    scene.counts.from = isFromLeft ? left + 30 : right - 30
    scene.counts.to = isFromLeft ? right - 30 : left + 30
    bring(scene, "hatstand", scene.counts.from, { does: "runs" })
    scene.counts.isLocked =
      run.happenings.lore.came.holdThis?.what === "opened" ? 1 : 0
    go(scene, "arrives")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const stand = actor(scene, "hatstand")
    if (part === "arrives") {
      if (!walk(stand, scene.x + (counts.from < scene.x ? -70 : 70), RUNS))
        return
      act(stand, "puffs")
      bring(scene, "parcel", scene.x, { does: "waits" })
      tell(run, scene, "put down", scene)
      go(scene, "asks")
    } else if (part === "asks") {
      if (!recite(run, scene, greeting(run))) return
      act(stand, "runs")
      go(scene, "waits")
    } else if (part === "waits") {
      const parcel = actor(scene, "parcel")
      if (stand.does === "runs" && walk(stand, counts.to, RUNS)) leave(stand)
      if (parcel.does === "waits" && isStruck(run, parcel, 70, 80)) {
        if (counts.isLocked) {
          if (parcel.steps > 40) tell(run, scene, "clanks", parcel)
          parcel.steps = 0
        } else {
          act(parcel, "bursts")
          tell(
            run,
            scene,
            "burst",
            { x: parcel.x, y: parcel.y - 30 },
            { health: heal(run, SPILT) },
          )
          go(scene, "spilt")
          return
        }
      }
      if (isNear(run, parcel, WITHIN) && counts.still > LIFTS) {
        leave(parcel)
        const isTrusted = isKnown(run.happenings.lore)
        giveGift(run, "parcel", isTrusted ? { holds: TRUSTED } : {})
        leave(stand)
        close(run, scene, "held")
      } else if (steps > WAITS) go(scene, "returns")
    } else if (part === "spilt") {
      const isBack = findActor(scene, "hatstand")?.does !== "goes"
      if (steps < 40) return
      if (!isBack && steps === 40)
        Object.assign(stand, { does: "runs", steps: 0 })
      if (
        stand.does === "runs" &&
        !walk(stand, scene.x + (counts.to > scene.x ? 120 : -120), RUNS)
      )
        return
      if (stand.does === "runs") {
        act(stand, "droops")
        speak(
          run,
          scene,
          "hatstand",
          "It was for you, in fact. For later. It was a hot-water bottle.",
        )
      }
      if (stand.steps < 220) return
      leave(stand)
      leave(findActor(scene, "parcel"))
      close(run, scene, "opened")
    } else if (part === "returns") {
      if (steps === 1) Object.assign(stand, { does: "runs", steps: 0 })
      if (stand.does === "runs") {
        if (!walk(stand, scene.x + (counts.to > scene.x ? 70 : -70), RUNS))
          return
        act(stand, "puffs")
        speak(
          run,
          scene,
          "hatstand",
          "Back! Nobody held it? No. Well. It is quite heavy.",
        )
      }
      if (stand.steps < 190) return
      leave(stand, findActor(scene, "parcel"))
      close(run, scene, "declined")
    }
  },
}
