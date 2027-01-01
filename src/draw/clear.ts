/*
 * How foes are kept from getting lost in a fight. There are two ways to choose from,
 * and the plain one: `/?debug&foes=a`, `b` or `off`.
 */

const WAYS = ["off", "a", "b"] as const
type Way = (typeof WAYS)[number]

const USUAL: Way = "off"

let way: Way = USUAL

export const clearWay = (): Way => way

/** Chooses one by its name. Any other name is the usual one. */
export const chooseClearWay = (name: string | null) => {
  way = WAYS.find((one) => one === name) ?? USUAL
}
