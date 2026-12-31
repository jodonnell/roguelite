/*
 * Rings, stars and words are the loudest that a blow throws up. Of all of them there
 * are only so many at a time, or nobody sees the fight behind them.
 */

type Loud = Readonly<{
  /** Whether nothing is left of it. */
  isOver: () => boolean
  /** Takes it away at once, as something newer needs its place. */
  end: () => void
}>

export const MOST_LOUD = 2

export const createFew = (most = MOST_LOUD) => {
  let there: Loud[] = []
  return (one: Loud) => {
    there = there.filter(({ isOver }) => !isOver())
    // The newest wins.
    while (there.length >= most) there.shift()?.end()
    there.push(one)
  }
}

/** All of them share it, whoever throws them. */
export const amongFew = createFew()
