import type { Plate } from "./plate"
import { title } from "./title"

/** Every page of glass. */
export const plates = { title } satisfies Record<string, Plate>

export type PlateName = keyof typeof plates
