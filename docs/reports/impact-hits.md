# What a hit leaves in the glass

**The idea: each way to hit breaks the glass of a foe in its own way.** Before, nearly all of the blows that I filmed threw up the same star
of nine spikes, and it hid the foe. Now one dark-edged break is on the foe itself, for as long as the hit stops the picture and an
eighth of a second more. It flies off with the foe. No rule, time, throw or damage has changed.

![Before above, now below](../shots/impact-hits/sheet.jpg)

[clip.mp4](../shots/impact-hits/clip.mp4) is 20 seconds, all nine heroes, before on the left and now on the right.

- **Heroes:** bellguard a slash, and his third blow splits the glass. Grandmother a hole, out at the back. Magpie two nicks. Miller a
  web, as of a stone in a window. Foxglove a flower. Doorward a keyhole. War horse a horseshoe, and at a gallop a lance. Angler a wet
  slap. Beekeeper three pricks for each sting, which left nearly nothing before.
- **Weapons:** the chandelier and the pretzel a lash, the sloth claws, the net a mesh, the dachshund a bite, the fiddle four strings,
  gong and tuning fork waves, both birds a beak, ladle and pancake a dent, the rolling pin its track, the saddlebag a corner, or a hoof when the horse kicks.
- **Splinters** fly as the blow went: out at the back of who is pierced, all around a hammer, up from a hoof. There are fewer.
- **A last blow** shows its mark too, and no longer a star over the pieces, so one sees the foe break.
- **Numbers** reach their size sooner, go sooner (18 steps at rest, not 24), spring up at the head and not on the face, and
  a scratch is smaller and a great blow larger than before.

**`npm run clear`, on the same 4430 looks:**

|        | lost | idle | winding up | striking | out of breath | hero lost | rivals |
| ------ | ---- | ---- | ---------- | -------- | ------------- | --------- | ------ |
| before | 19%  | 16%  | 15%        | 14%      | 48%           | 28%       | 5.4%   |
| after  | 18%  | 16%  | 14%        | 16%      | 46%           | 28%       | 5.4%   |

Only foes that strike are lost a little more: 2 points of 224 looks, so about 4 looks. A frame with 13 foes takes as long as before
(184 ms, and 188 before, without a graphics card) and one draw more: 121, not 120.

**To see it:** `npm run blows` lays all blows side by side on a small, a middling and a great foe, `npm run blows magpie` only some.

**For a person to judge. Nobody has felt this:** whether one knows a mark in a tenth of a second, whether the numbers go too soon to
be read, whether the web of the miller is too much on a small foe, and whether the last blow misses its star.

**Changed outside of my files**, each a commit of its own: a hit tells what kind of blow it was (`by` in `events.ts`, `hurt.ts`), and
the gold shoes that hung in the air after a kick are gone (`src/draw/heroes/knacks/warhorse.ts`), as the foe has the shoe now.

**Left:** the magpie stands before whom it stabs, so its nicks are still seen least. The smoker's cloud hides the pricks. Jars and chests still break
with the old star. Knacks draw much of their own over the mark, most of all the miller's quake and the tuning fork.

**For AGENTS.md:** under "A weapon" and "A hero": "Say in `src/draw/marks/index.ts` which mark it leaves, and look at it with
`npm run blows`".
