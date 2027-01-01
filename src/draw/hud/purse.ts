import { Container, Graphics } from "pixi.js"
import { isAtBeginning } from "@/src/sim/entrance"
import { wayHomeIn } from "@/src/sim/homeward"
import type { Legacy } from "@/src/sim/legacy"
import { paidBy } from "@/src/sim/promises"
import type { Run } from "@/src/sim/state"
import { createGoldRecord } from "@/src/draw/moments/goldRecord"
import { createPurseEye } from "@/src/draw/hunter/purseEye"
import { drawCoin, PALE, say } from "@/src/draw/pages/text"
import { percent } from "@/src/draw/upgrades/percent"
import { drawHouse } from "./house"
import { createCarriedPrints } from "./carriedPrints"
import { turns } from "@/src/draw/turns"

/*
 * The purse in the corner: what the hero carries, and beside a small house, what is
 * safe at home. The blueprints that it carries are there too. The eye of the hunter opens on the coin, as only what is carried draws
 * it. Whoever hasn't seen gold get lost yet is told so with the first coins.
 */

/** From the coin's middle to the amount. The house is below, and its amount too. */
const AMOUNT_AT = 28
/** As wide as the widest digit, so that what is beside it doesn't tremble. */
const DIGIT = 19
const HOME_Y = 37
/** From what is at home to the middle of the first blueprint. */
const PRINTS_AT = 46
/** The first few heirs are told what becomes of gold, once each. */
const TOLD_TO = 3
const tellsOf = ({ stats }: Run) =>
  `You carry this. If you fall, only ${percent(stats.homeShare)} of it gets home.`
const TELLS_SECONDS = 7
/** Whoever leaves the room after so long has read it. */
const READ_SECONDS = 3

export const createPurseSign = () => {
  const coin = new Graphics()
  drawCoin(coin, 0, 0, 21)
  const eye = createPurseEye()
  const gold = say("0", AMOUNT_AT, -1, { size: 34, color: "#ffe9a8" })
  gold.anchor.set(0, 0.5)
  const house = new Graphics()
  drawHouse(house)
  const kept = say("0", AMOUNT_AT, 0, { size: 25, color: PALE })
  kept.anchor.set(0, 0.5)
  const home = new Container({ children: [house, kept] })
  home.y = HOME_Y
  const tells = say("", 0, HOME_Y, { size: 25, color: "#fff4d6" })
  tells.anchor.set(0, 0.5)
  const prints = createCarriedPrints()
  prints.view.y = HOME_Y + 15
  const record = createGoldRecord()
  const view = new Container({
    children: [record.view, home, coin, eye.view, gold, prints.view, tells],
  })
  let shownIn: Run | null = null
  let room = -1
  let jump = 0
  let homeJump = 0
  /** For how long it has been told, or null before that. */
  let told: number | null = null

  return {
    view,
    /** From the coin's middle to the end of the amount. */
    wide: () => AMOUNT_AT + gold.text.length * DIGIT,
    /** Tells whether there is more or less in it than before. */
    draw(run: Run, legacy: Legacy, seconds: number): boolean {
      const now = String(run.gold)
      const isNew = shownIn !== run
      // The next part of a castle is another run, but the same heir.
      if (shownIn?.heir !== run.heir) told = null
      shownIn = run
      if (run.at !== room && (told ?? 0) >= READ_SECONDS) told = TELLS_SECONDS
      room = run.at
      const hasChanged = gold.text !== now
      gold.text = now
      if (hasChanged && !isNew) jump = 1
      jump = Math.max(0, jump - seconds * 5)
      coin.scale.set(1 + jump * 0.25)
      gold.scale.set(1 + jump * 0.12)
      eye.draw(run, seconds)
      // What a promise has paid is there already, though it is counted at the end.
      const isCounted = legacy.family.at(-1)?.name === run.heir.name
      const safe = legacy.gold + (isCounted ? 0 : paidBy(run))
      if (kept.text !== String(safe)) homeJump = isNew ? 0 : 1
      homeJump = Math.max(0, homeJump - seconds * 2.5)
      home.scale.set(1 + Math.sin(homeJump * Math.PI) * 0.35)
      kept.text = String(safe)
      prints.view.x = AMOUNT_AT + kept.width + PRINTS_AT
      prints.draw(run, seconds)
      const wide = prints.wide()
      tells.x = AMOUNT_AT + kept.width + 24 + wide

      const words = tellsOf(run)
      if (tells.text !== words) tells.text = words
      const isDue =
        run.gone < TOLD_TO &&
        run.gold > 0 &&
        !run.ending &&
        // The first room of all teaches how to walk, which is enough at a time.
        !(run.isNew && isAtBeginning(run, run.at)) &&
        // A way home says it itself, and more.
        !wayHomeIn(run) &&
        (told ?? 0) < TELLS_SECONDS
      const isTold = isDue && turns.ask("purse", "find", words)
      if (isTold) told = (told ?? 0) + seconds
      const alpha = tells.alpha + (isTold ? 4 : -4) * seconds
      tells.alpha = Math.max(0, Math.min(1, alpha))
      record.draw(run, legacy, seconds)
      // Its words go where the house is.
      home.visible = !record.view.visible
      return hasChanged && !isNew
    },
  }
}
