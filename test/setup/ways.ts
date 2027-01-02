import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

/*
 * Runs once, before all tests. To find all the ways through a room takes a bot a second or
 * so, and several processes play the same rooms: here each finds what another has found. The
 * folder is new each time, as the ways are others once the rules have changed.
 */
export default () => {
  const folder = mkdtempSync(join(tmpdir(), "ways-"))
  process.env.BOT_WAYS = folder
  return () => rmSync(folder, { recursive: true, force: true })
}
