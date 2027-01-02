/** Titles to choose from, by their number: `/?debug&title=1`. */
const ASKED = { 1: "titleBell", 2: "titleClimb", 3: "titleGrin" } as const

export type PictureName = (typeof ASKED)[keyof typeof ASKED]
export type TitleName = "title" | PictureName

/** Which the address asks for, or the one that there is. */
export const titleIn = (query: URLSearchParams): TitleName => {
  const asked = Number(query.has("debug") ? query.get("title") : 0)
  return asked in ASKED ? ASKED[asked as keyof typeof ASKED] : "title"
}
