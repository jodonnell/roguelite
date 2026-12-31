import { hasQuirk } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import { giveGift } from "./gifts/give"
import type { Happening, Scene } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  go,
  isNear,
  isStruck,
  leaveAll,
  recite,
  tell,
  walk,
} from "./scene"

/** She goes to these places, as parts of the way that she has, and rests a bar on each. */
const FIGURES = [0.6, -0.5, 1, 0.1, -1, 0]
const WAY = 190
const PACE = 3.4
const BAR = 34
const NOTE_STEPS = 17
/** So near is with her, and so much of the time has to be. */
const WITH_HER = 165
const ENOUGH = 0.6
const WAITS = 760
const COMES = 34

const takeKey = (run: Run, scene: Scene) => {
  act(actor(scene, "dancer"), "stopped")
  act(actor(scene, "musicBox"), "robbed")
  tell(run, scene, "key", { x: scene.x, y: scene.y - 40 })
  go(scene, "robbed")
}

export const oneTurn: Happening = {
  title: "One Turn Left",
  needs: 9,
  open(_run, scene) {
    bring(scene, "musicBox", scene.x)
    bring(scene, "dancer", scene.x + 70)
    Object.assign(scene.counts, {
      figure: 0,
      bar: 0,
      with: 0,
      danced: 0,
      note: 0,
    })
    go(scene, "waits")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const dancer = actor(scene, "dancer")
    const box = actor(scene, "musicBox")
    if (part === "waits" || part === "dance") {
      if (isStruck(run, box, 90, 70) || isStruck(run, dancer, 60)) {
        takeKey(run, scene)
        return
      }
    }
    if (part === "waits") {
      const isKin = hasQuirk(run.heir, "clockwork")
      recite(run, scene, [
        ["dancer", "There is one turn left in the spring."],
        isKin
          ? ["dancer", "You tick too. Then you know. Would you?"]
          : ["dancer", "I was keeping it for somebody. Would you?"],
      ])
      const isClose = isNear(run, dancer, 130) && counts.still > COMES
      if (isClose) {
        act(dancer, "dances")
        act(box, "plays")
        scene.says = null
        go(scene, "dance")
      } else if (steps > WAITS) go(scene, "alone")
    } else if (part === "dance") {
      counts.danced += 1
      if (Math.abs(run.hero.x - dancer.x) < WITH_HER) counts.with += 1
      if (counts.danced % NOTE_STEPS === 0) {
        tell(run, scene, `tune ${counts.note}`, box)
        counts.note += 1
      }
      const room = Math.min(
        WAY,
        scene.right - scene.x - 40,
        scene.x - scene.left - 40,
      )
      const isThere = walk(
        dancer,
        scene.x + FIGURES[counts.figure] * room,
        PACE,
      )
      if (isThere) counts.bar += 1
      if (counts.bar < BAR) return
      Object.assign(counts, { bar: 0, figure: counts.figure + 1 })
      if (counts.figure < FIGURES.length) return
      act(dancer, "stopped")
      act(box, "robbed")
      go(scene, counts.with > counts.danced * ENOUGH ? "danced" : "watched")
    } else if (part === "danced") {
      const isDone = recite(run, scene, [
        ["dancer", "That was it. That was the whole of it."],
        ["dancer", "You were a little late on the turns. It was lovely."],
      ])
      if (!isDone) return
      giveGift(run, "waltz")
      close(run, scene, "danced")
    } else if (part === "robbed") {
      const isDone = recite(run, scene, [
        ["dancer", "Oh. ... No, take it. It only goes round."],
      ])
      if (!isDone) return
      giveGift(run, "key")
      close(run, scene, "robbed")
    } else if (part === "watched") {
      const isDone = recite(run, scene, [
        ["dancer", "Did you see? I hope that somebody saw."],
      ])
      if (isDone) close(run, scene, "watched")
    } else if (part === "alone") {
      const isDone = recite(run, scene, [
        ["dancer", "Another time. It keeps, if one stands very still."],
      ])
      if (!isDone) return
      leaveAll(scene)
      close(run, scene, "left")
    }
  },
}
