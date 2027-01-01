/*
 * Stands in for the parts of Node that the bot keeps what it has learned with. A page has
 * none of them, and the bot never asks for them there: see `FOLDER` in `test/bot/ways.ts`.
 */
const missing = (): never => {
  throw new Error("A page has no files")
}
export const createHash = missing
export const existsSync = missing
export const mkdirSync = missing
export const readFileSync = missing
export const renameSync = missing
export const writeFileSync = missing
export const threadId = 0
