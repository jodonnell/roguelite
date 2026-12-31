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
  leave,
  type Lines,
  recite,
  speak,
  tell,
} from "./scene"

const WAITS = 800
const WITHIN = 100
const STANDS = 60
/** After so many homes there is no bad luck left in it. */
const HOMES = 3

const LINES: readonly Lines[] = [
  [
    ["sevenYears", "Free to a good home. Seven years of bad luck."],
    ["sevenYears", "It isn't all bad. It is mostly other people's."],
  ],
  [
    ["sevenYears", "It's you! Or one like you. It's only four years now."],
    ["sevenYears", "Nobody has ever kept me for this long."],
  ],
  [["sevenYears", "One year left. I have been so careful with it."]],
  [
    ["sevenYears", "It's all gone. I don't know what I am now."],
    ["sevenYears", "Can I still come?"],
  ],
]

const homesOf = ({ homes }: Lore) => Math.min(HOMES, homes)

export const goodHome: Happening = {
  title: "Free to a Good Home",
  needs: 7,
  goesOn: ({ homes }) => homes > 0,
  open(run, scene) {
    bring(scene, "sevenYears", scene.x, { does: "waits" })
    scene.counts.homes = homesOf(run.happenings.lore)
    go(scene, "asks")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const one = actor(scene, "sevenYears")
    faceHero(one, run)
    if (part === "asks") {
      recite(run, scene, LINES[counts.homes])
      if (isStruck(run, one, 70, 80)) {
        act(one, "droops")
        tell(run, scene, "chipped", { x: one.x, y: one.y - 30 })
        speak(
          run,
          scene,
          "sevenYears",
          "Yes. People do that. That's how I started.",
        )
        go(scene, "struck")
      } else if (isNear(run, one, WITHIN) && counts.still > STANDS) {
        act(one, "beams")
        speak(
          run,
          scene,
          "sevenYears",
          "Really? Mind your head. From now on, I mean.",
        )
        go(scene, "adopted")
      } else if (steps > WAITS) {
        speak(
          run,
          scene,
          "sevenYears",
          "That's all right. I'll wait. I have years.",
        )
        go(scene, "declined")
      }
    } else if (steps > 130) {
      if (part === "adopted") {
        giveGift(run, counts.homes >= HOMES ? "luck" : "years")
        run.happenings.lore.homes += 1
      }
      leave(one)
      close(run, scene, part)
    }
  },
}
