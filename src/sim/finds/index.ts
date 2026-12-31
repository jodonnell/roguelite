import type { Find } from "./find"
import { quarrelsomeKettle } from "./quarrelsomeKettle"

/** Every find that can turn up in a run. */
export const finds = {
  quarrelsomeKettle,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds
