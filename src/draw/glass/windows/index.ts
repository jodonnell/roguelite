import { bellTree } from "./bellTree"
import type { Picture } from "./picture"

/** Every picture that a great window can have. */
export const windows = {
  bellTree,
} satisfies Record<string, Picture>

export type WindowName = keyof typeof windows
