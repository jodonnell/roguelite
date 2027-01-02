type Draws<Args extends unknown[], Result> = {
  draw: (...args: Args) => Result
}

/**
 * Pixi takes a size of 0 for no size, and draws all that is in its buffer once more instead of
 * nothing, or fails to. That size is what a shape has that stands alone and has shrunk to
 * nothing, such as a glow that goes out.
 */
export const leaveOutEmpty = <Result, Args extends unknown[]>(
  system: Draws<Args, Result | undefined>,
) => {
  const draw = system.draw.bind(system)
  system.draw = (...args) => (args[1] === 0 ? undefined : draw(...args))
}
