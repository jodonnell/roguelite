import type { Glass } from "./paintPart"

/** Pictures of whoever has to be found at once: they are painted in a better light. */
const lit = new WeakSet<Glass>()

/** To be said before they are painted, which happens once. */
export const lightUp = (pictures: readonly Glass[]) => {
  for (const glass of pictures) lit.add(glass)
}
export const isLit = (glass: Glass) => lit.has(glass)
