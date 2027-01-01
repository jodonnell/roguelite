# Whoever goes up is a ringer, and nobody's heir

All texts now speak of the town's bell ringers. One small rule changed too: nobody has the last name of one before.
Three are still offered, and gold and upgrades work as before. Pictures: `docs/shots/ringers/`.

- **Who is who now:** Cousin Grabbeth is Treasurer Grabbeth, the ringers' old one, and shouts "Fees, dear!". The great-aunt
  is the late chairwoman, and still takes her 20%. The portrait knows your walk, which his wife taught the next ringer, and
  so on up to you. The receipt says that the ringers paid for the castle, twice. Osbert and Perpetua are just themselves.
- **The ending** has a pane for each ringer. **The opening** has no words, and its five friends fit as they are.
- **Stayed:** Uncle's Whale, the aunts of the rooms, Mother Gibbous, Auntie Drizzle, and the notary's own family tree.
- **The test** `test/draw/noFamily.test.ts` reads all texts out of the code, and refuses the words of before.
- **Your decision:** the bell did the harm, so the winner tells it to hush and it becomes a lamp. It doesn't ring again at
  the end. I left that, as the last joke needs it.
- **Seen, not mended:** of whoever has two quirks, the words in the choice of three touch each other.
- **Not run:** the browser tests. I looked at seven pages drawn by the game instead.

## For AGENTS.md

- Add: "Whoever goes in is a ringer, related to nobody. Say a name, 'the next one' or 'you', and 'the ringers' seldom."
- Until the code is renamed, add: "In code they are still `Heir`, `family` and `Legacy`."

## Renaming it in code later, in one step
About 4,700 places in some 600 files, so on a day when no other branch is open. A script does `git mv` for the files
(`heirs.ts`, `legacy.ts`, `kin/`, `family.ts`, `greatAunt.ts`, `cousin.ts`), then replaces whole words: Heir to Ringer, Ancestor
to Gone, family to ringers, Legacy to Company, greatAunt to chairwoman, cousin to treasurer. Then prettier and `npm run check`.
Names such as `company.ts` exist already, so look first. Saves are lost, as their keys change too.

## Three ideas for how the next one is chosen

1. **The rope.** All ringers stand in the belfry of the town, each at a rope. You pull one, and hear its note before you see
   who comes. Each hero has a note, and each oddness bends it. Who listens knows after a while whom to expect. Three
   ropes hang low enough each time. The risk: whoever plays without sound needs the same in light.
2. **The rota.** A list hangs on the door: who is on duty today, tomorrow and the day after. You send the first, or let
   two swap, which costs the one who swaps a little gold from the chest. So one sees the next runs coming, and saves a
   strong one for a lord. Who comes home goes to the end of the list, and who falls leaves a gap that a new one fills.
   The risk: a bad day on the list feels like a duty.
3. **The hat.** The last one's hat lies in the castle or hangs on its hook. Three volunteers each say why they want to go:
   to fetch the hat, to beat what felled its owner, or to bring home a sum of gold. You choose a reason, and the ringer comes
   with it. Whoever keeps its word brings more home. The risk: the reasons have to stay fresh for many runs.
