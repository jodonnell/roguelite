const twoDigits = (value: number) => String(value).padStart(2, "0")

/** The day by the clock on the wall, as in 2031-04-09. */
export const dayOf = (date: Date): string =>
  [
    date.getFullYear(),
    twoDigits(date.getMonth() + 1),
    twoDigits(date.getDate()),
  ].join("-")

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  )

/** As it is said: 9 April. */
export const spokenDay = (day: string): string => {
  const [, month, date] = day.split("-").map(Number)
  return `${date} ${MONTHS[month - 1]}`
}

/** So many days before another. */
export const dayBefore = (day: string, count: number): string => {
  const [year, month, date] = day.split("-").map(Number)
  return dayOf(new Date(year, month - 1, date - count))
}
