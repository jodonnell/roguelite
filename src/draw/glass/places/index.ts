import { attic } from "./attic"
import { kitchens } from "./kitchens"
import { paper } from "./paper"
import type { Place } from "./place"
import { quietFloor } from "./quietFloor"
import { rooftops } from "./rooftops"

/** By the number of the part. */
const places: Readonly<Record<number, Place>> = {
  0: kitchens,
  1: quietFloor,
  2: attic,
  3: rooftops,
  4: paper,
}

/** What a room is built of, by its part, or by its name if it is a hall. */
export const placeOf = (
  home: number | undefined,
  name: string | undefined,
): Place | undefined =>
  home === undefined
    ? Object.values(places).find(({ halls }) => name && halls?.includes(name))
    : places[home]
