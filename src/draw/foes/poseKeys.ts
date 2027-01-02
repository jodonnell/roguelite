import type { FoeGlass, Place, Pose } from "./foeGlass"

/*
 * All poses of a foe as plain numbers, each under a name like "head.turn".
 */

/** The one that a pose leads on to, after so many others. */
export const nameOfKey = (look: string, i: number) =>
  i > 0 ? `${look} > ${i}` : look

/** The numbers of every pose, all with the same names. */
export const flatten = (glass: FoeGlass) => {
  const all = Object.entries(glass.poses).flatMap(([look, one]) =>
    [one, ...(one.next ?? [])].map(
      ({ pose }, i) => [nameOfKey(look, i), pose] as const,
    ),
  )
  const names = new Set<string>()
  for (const [, pose] of all) {
    for (const [part, place] of Object.entries(pose)) {
      for (const name of Object.keys(place)) names.add(`${part}.${name}`)
    }
  }
  const flat = (pose: Pose) =>
    Object.fromEntries(
      [...names].map((name) => {
        const [part, place] = splitName(name)
        return [name, pose[part]?.[place] ?? 0]
      }),
    )
  return Object.fromEntries(all.map(([name, pose]) => [name, flat(pose)]))
}

/** The part and its place, out of a name like "head.turn". All of them come in every step. */
const splits = new Map<string, [string, keyof Place]>()
export const splitName = (name: string) => {
  let split = splits.get(name)
  if (!split) {
    split = name.split(".") as [string, keyof Place]
    splits.set(name, split)
  }
  return split
}
