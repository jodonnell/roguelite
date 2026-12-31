/**
 * The miller sneezes when he has stood still for a while. His pose knows when, and
 * says so here to what draws his flour, which flies out of his beard.
 */
let isDue = false

export const sneezeNow = () => {
  isDue = true
}

/** Tells once whether he has just sneezed. */
export const hasSneezed = (): boolean => {
  const has = isDue
  isDue = false
  return has
}
