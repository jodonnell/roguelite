/** Legs of a fight, counted in bars of so many beats. */
export const legsIn = (bar: number) => {
  const leg = (first: number, bars: number, loud: number) => ({
    from: first * bar,
    to: (first + bars) * bar,
    loud,
  })
  return {
    leg,
    /** A part of the fight: three times eight bars. */
    inThrees: (first: number, loud: number) =>
      [0, 8, 16].map((after) => leg(first + after, 8, loud)),
  }
}
