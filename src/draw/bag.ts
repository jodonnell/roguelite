/**
 * Takes one after the other out of a bag. What was taken goes back in at the far
 * end, so that nothing comes again before most others have been seen.
 */
export const createBag = <Thing>(
  things: readonly Thing[],
  random: () => number = Math.random,
): (() => Thing) => {
  /** The next is taken from the first of these. What was taken goes last. */
  const line = [...things]
  // Where it begins is left to chance too.
  for (let i = line.length - 1; i > 0; i -= 1) {
    const other = Math.floor(random() * (i + 1))
    ;[line[i], line[other]] = [line[other], line[i]]
  }
  const near = Math.max(1, Math.ceil(line.length / 3))
  return () => {
    const [thing] = line.splice(Math.floor(random() * near), 1)
    line.push(thing)
    return thing
  }
}
