import { almanacFor } from "@/src/sim/almanac"
import { giveFind } from "@/src/sim/finds/bag"
import { findNames, findOf } from "@/src/sim/finds"
import { draw, pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Happening, Scene } from "./happening"
import {
  act,
  actor,
  bring,
  close,
  faceHero,
  findActor,
  go,
  hasJumped,
  isStruck,
  leaveAll,
  recite,
  speak,
  tell,
} from "./scene"

const FIRST = 10
const MORE = 10
/** How high the vase goes: 30 to 70. */
const VASE_LEAST = 30
const VASE_STEPS = 5
/** The vase thinks for so long, and longer when it gets dear. */
const THINKS = 65
const GOING = 85
const GONE = 170
const SOLD = 245
const HEARD_WITHIN = 620
/** What a broken vase is worth. */
const BREAKAGE = 20
/** Who has driven the price up by so many bids gets this for the trouble. */
const DRIVES = 3
const COMMISSION = 12

const NUMBERS: Readonly<Record<number, string>> = {
  10: "Ten",
  20: "Twenty",
  30: "Thirty",
  40: "Forty",
  50: "Fifty",
  60: "Sixty",
  70: "Seventy",
  80: "Eighty",
}
const say = (price: number) => NUMBERS[price] ?? `${price}`

const bid = (scene: Scene, isHero: boolean) => {
  const { counts } = scene
  counts.price += counts.price === 0 ? FIRST : MORE
  counts.isHero = isHero ? 1 : 0
  counts.since = 0
  if (isHero) counts.bids += 1
}

const left = ({ finds }: Run) =>
  findNames.filter((name) => !finds.has.includes(name))

const sellToHero = (run: Run, scene: Scene) => {
  const { counts } = scene
  const lot = pick(run.happenings, left(run))
  run.gold -= counts.price
  tell(run, scene, "sold", actor(scene, "lot"), { gold: -counts.price })
  giveFind(run, lot)
  const { x, y } = actor(scene, "lot")
  run.events.push({ type: "gained", find: lot, x, y: y - 60 })
  act(actor(scene, "lot"), "shown")
  speak(
    run,
    scene,
    "gavel",
    `Sold! It is ${/^[AEIOU]/.test(findOf(lot).name) ? "an" : "a"} ${findOf(lot).name}. No returns.`.replace(
      /an? (The|A|An) /,
      "$1 ",
    ),
  )
  go(scene, "sold")
}

export const auction: Happening = {
  title: "Going, Going",
  needs: 9,
  isFor: (run) =>
    almanacFor(run.gone).has("custom", "finds") &&
    run.gold >= FIRST + MORE &&
    left(run).length > 0,
  open(run, scene) {
    const { x } = scene
    bring(scene, "lot", x)
    bring(scene, "gavel", x + 130, { facing: -1 })
    bring(scene, "vase", x - 140, { facing: 1 })
    Object.assign(scene.counts, { price: 0, isHero: 0, bids: 0, since: 0 })
    scene.counts.most = VASE_LEAST + MORE * draw(run.happenings, VASE_STEPS)
    go(scene, "opens")
  },
  step(run, scene) {
    const { part, steps, counts } = scene
    const vase = actor(scene, "vase")
    const gavel = actor(scene, "gavel")
    if (part === "opens") {
      const isDone = recite(run, scene, [
        ["gavel", "Lot nineteen! Nobody knows what it is. It hums."],
        ["gavel", "To bid, jump. Only jump if you mean it."],
      ])
      if (!isDone) return
      bid(scene, false)
      act(vase, "bids")
      speak(run, scene, "vase", "Ten. It would look well beside me.")
      go(scene, "bids")
    } else if (part === "bids") {
      counts.since += 1
      const { since, price } = counts
      if (isStruck(run, vase)) {
        act(vase, "broken")
        tell(run, scene, "smashed", { x: vase.x, y: vase.y - 60 })
        counts.price += BREAKAGE
        go(scene, "broken")
        return
      }
      const isHere = Math.abs(run.hero.x - scene.x) < HEARD_WITHIN
      if (isHere && !counts.isHero && hasJumped(run)) {
        if (run.gold < price + MORE) {
          speak(run, scene, "gavel", "And with what, exactly?")
          counts.since = Math.min(since, GOING)
          return
        }
        bid(scene, true)
        faceHero(gavel, run)
        act(gavel, "points")
        tell(run, scene, "bid", run.hero)
        speak(
          run,
          scene,
          "gavel",
          `${say(counts.price)}! From the one in the air.`,
        )
        return
      }
      const isDear = price + MORE >= counts.most
      const thinks = isDear ? THINKS * 1.8 : THINKS
      if (counts.isHero && since > thinks && price + MORE <= counts.most) {
        bid(scene, false)
        act(vase, isDear ? "trembles" : "bids")
        tell(run, scene, "bid", vase)
        speak(
          run,
          scene,
          "vase",
          isDear
            ? `${say(counts.price)}. ... Oh dear. That is all my flowers.`
            : `${say(counts.price)}. It matches my handles.`,
        )
        return
      }
      if (since === GOING * 1.4)
        speak(run, scene, "gavel", `${say(price)}. Going ...`)
      if (since === GONE) speak(run, scene, "gavel", "Going ...")
      if (since < SOLD) return
      act(gavel, "strikes")
      tell(run, scene, "gavel", gavel)
      if (counts.isHero) sellToHero(run, scene)
      else go(scene, "outbid")
    } else if (part === "broken") {
      if (
        !recite(run, scene, [
          [
            "gavel",
            `Well. That simplifies things. ${counts.price}, with the breakage.`,
          ],
        ])
      )
        return
      act(gavel, "strikes")
      tell(run, scene, "gavel", gavel)
      if (run.gold >= counts.price) sellToHero(run, scene)
      else go(scene, "poor")
    } else if (part === "outbid") {
      const isPaid = counts.bids >= DRIVES
      const isDone = recite(run, scene, [
        ["gavel", "Sold! To the vase. Again."],
        isPaid
          ? ["gavel", "And a little something for the one who drove her up."]
          : ["vase", "It's another vase. I knew it. I always buy the vase."],
      ])
      if (!isDone) return
      if (isPaid) {
        run.gold += COMMISSION
        tell(run, scene, "lent", gavel, { gold: COMMISSION })
      }
      leaveAll(scene)
      close(run, scene, "outbid")
    } else if (part === "poor") {
      if (
        !recite(run, scene, [
          ["gavel", "You can't even pay for her. Lot withdrawn!"],
        ])
      )
        return
      leaveAll(scene, "vase")
      close(run, scene, "smashed")
    } else if (part === "sold" && steps > 190) {
      const isWhole = findActor(scene, "vase")?.does !== "broken"
      leaveAll(scene, ...(isWhole ? [] : (["vase"] as const)))
      close(run, scene, "bought")
    }
  },
}
