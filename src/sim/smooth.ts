/** An even way from 0 to 1 that begins and ends softly. */
export const smooth = (part: number) => part * part * (3 - 2 * part)
