import type { Container } from "pixi.js"

/** Whether it is on a page, or in a room, that is shown now. */
export const isShown = ({ visible, destroyed, parent }: Container): boolean =>
  visible && !destroyed && (!parent || isShown(parent))
