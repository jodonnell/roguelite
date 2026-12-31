import type { Ancestor } from "./legacy"
import { parts } from "./parts"

/** How often a family has beaten the lord of each part of the castle. */
export const timesBeaten = (family: readonly Ancestor[]): number[] =>
  parts.map(
    (_, part) =>
      family.filter(
        ({ from = 0, lords = 0 }) => part >= from && part < from + lords,
      ).length,
  )
