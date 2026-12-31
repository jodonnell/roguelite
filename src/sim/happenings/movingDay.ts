import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { giveGift } from "./gifts/give"
import type { Actor, ActorLook, Happening, Scene } from "./happening"
import {
  act,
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
  walk,
} from "./scene"

/** They come one after the other, so many steps apart. */
const APART = 62
const ORDER: readonly ActorLook[] = ["wardrobe", "armchair", "lamp", "stool"]
const PACE = 2.7
/** Whoever is robbed runs. */
const FLIGHT = 8
const SHORT_LEGS = 1.9
/** What is in the drawers of the wardrobe. */
const DRAWERS = 25
const NEAR = 120
const STAYS_NEAR = 55
/** How long the stool waits, before it goes after them. */
const WAITS = 640

/** The end that they come from, which is the one that the hero is farther from. */
const wayOf = ({ left, right }: Scene, { hero }: Run) =>
  hero.x - left > right - hero.x
    ? { from: left + 40, to: right - 40 }
    : { from: right - 40, to: left + 40 }

const march = (scene: Scene, one: Actor, pace: number) => {
  if (one.does === "goes") return
  const { from, to } = scene.counts
  const isLeft = walk(one, to, pace)
  one.facing = to > from ? 1 : -1
  if (isLeft) leave(one)
}

const rob = (run: Run, scene: Scene, one: Actor) => {
  scatterGold(run, DRAWERS, one.x, one.y - 80)
  tell(run, scene, "spills", { x: one.x, y: one.y - 70 }, { gold: DRAWERS })
  for (const other of scene.actors)
    if (other.does !== "goes") act(other, "runs")
  go(scene, "flight")
  const who = one.does === "goes" ? "armchair" : one.look
  speak(run, scene, who, "Robbed! In our own hall! Run!")
}

export const movingDay: Happening = {
  title: "Moving Day",
  needs: 10,
  open(run, scene) {
    Object.assign(scene.counts, wayOf(scene, run))
    go(scene, "parade")
  },
  step(run, scene) {
    const { counts, actors, steps, part } = scene
    if (part === "parade") {
      const next = ORDER[actors.length]
      if (next && steps > actors.length * APART) {
        const way = counts.to > counts.from ? 1 : -1
        bring(scene, next, counts.from, { facing: way, does: "walks" })
      }
      if (steps === 40) {
        speak(run, scene, "wardrobe", "Mind yourself. We are moving out.")
      }
      if (steps === 230)
        speak(run, scene, "lamp", "It is the draft. It is always the draft.")
      for (const one of actors) {
        if (one.look !== "stool" || one.does !== "walks")
          march(scene, one, PACE)
        else if (walk(one, scene.x, SHORT_LEGS)) act(one, "sits")
        const isThere = one.does === "walks" || one.does === "sits"
        if (isThere && isStruck(run, one)) return rob(run, scene, one)
      }
      const [stool, ...others] = actors.toReversed()
      const isAlone =
        stool?.does === "sits" && others.every(({ does }) => does === "goes")
      if (isAlone) go(scene, "alone")
    } else if (part === "flight") {
      for (const one of actors) march(scene, one, FLIGHT)
      if (actors.every(({ does }) => does === "goes"))
        close(run, scene, "robbed")
    } else if (part === "alone") {
      const stool = findActor(scene, "stool")
      if (!stool) return
      recite(run, scene, [
        ["stool", "Wait for me? My legs are the short ones."],
        ["stool", "... They will notice. At the first high shelf."],
      ])
      faceHero(stool, run)
      if (isStruck(run, stool)) {
        speak(run, scene, "stool", "All right, all right. I'm going.")
        act(stool, "runs")
        go(scene, "after")
        return
      }
      counts.near = isNear(run, stool, NEAR) ? (counts.near ?? 0) + 1 : 0
      if (counts.near > STAYS_NEAR) {
        act(stool, "hops")
        speak(
          run,
          scene,
          "stool",
          "Are you going somewhere high? I am good at high.",
        )
        go(scene, "joins")
      } else if (steps > WAITS) {
        act(stool, "walks")
        go(scene, "after")
      }
    } else if (part === "after") {
      const stool = findActor(scene, "stool")
      if (!stool) return
      march(scene, stool, stool.does === "runs" ? FLIGHT : PACE)
      if (stool.does === "goes") close(run, scene, "lost")
    } else if (steps > 110) {
      giveGift(run, "stool")
      leave(findActor(scene, "stool"))
      close(run, scene, "joined")
    }
  },
}
