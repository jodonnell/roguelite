import { giveBoon } from "@/src/sim/folk/boons"
import { heroMiddle } from "@/src/sim/finds/harm"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import type { Gift } from "./gift"
import { type GiftName, giftKindOf } from "./index"

export const giftOf = ({ happenings }: Run, name: GiftName) =>
  happenings.gifts.find((gift) => gift.name === name && !gift.isOver)

/** Tells of something that a gift does. */
export const tellOf = (
  run: Run,
  { name }: Pick<Gift, "name">,
  what: string,
  { gold = 0, health = 0, x = run.hero.x, y = heroMiddle(run).y } = {},
) => run.events.push({ type: "gift", gift: name, what, gold, health, x, y })

/** Gives the hero something that lasts, and shows its card. */
export const giveGift = (
  run: Run,
  name: GiftName,
  counts: Readonly<Record<string, number>> = {},
  foe?: FoeName,
) => {
  const { boon, counts: usual } = giftKindOf(name)
  const { x, y } = run.hero
  const gift: Gift = {
    name,
    steps: 0,
    counts: { ...usual, ...counts },
    x,
    y,
    wasX: x,
    wasY: y,
    isOver: false,
    ...(foe && { foe }),
  }
  run.happenings.gifts.push(gift)
  const health = boon ? giveBoon(run, boon) : 0
  tellOf(run, gift, "comes", { health })
}

/** Heals the hero by as much as it lacks. Tells how much that was. */
export const heal = ({ hero, stats }: Run, health: number): number => {
  const given = Math.max(0, Math.min(health, stats.health - hero.health))
  hero.health += given
  return given
}

export const stepGifts = (run: Run) => {
  const { happenings: now } = run
  if (run.ending) return
  for (const gift of now.gifts) {
    gift.wasX = gift.x
    gift.wasY = gift.y
    gift.steps += 1
    giftKindOf(gift.name).step?.(run, gift)
  }
  if (now.gifts.some(({ isOver }) => isOver)) {
    now.gifts = now.gifts.filter(({ isOver }) => !isOver)
  }
}

/** A room with foes was won in this step. */
export const hasWonRoom = (run: Run, gift: Gift): boolean => {
  const { counts } = gift
  const { rooms, at } = run
  const room = rooms[at]
  const isFought = room.foes.length > 0
  const isSame = counts.at === at
  const hasWon =
    isSame &&
    counts.fought === 1 &&
    !isFought &&
    !room.siege?.waves.length &&
    !room.siege?.coming.length
  counts.at = at
  if (isFought) counts.fought = 1
  else if (hasWon || !isSame) counts.fought = 0
  return hasWon
}
