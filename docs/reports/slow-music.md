# Slow music

The drum and bass is gone. What came for it is slow and sad, for a few players in a large, dark hall.

**It waits for a choice.** Three versions are in `docs/sounds/slow-3/`: one that is closer, one that is wider, and one with a
melody. Until one is chosen, the game plays what I had written before: "ashes", "breathing" and "below", one for each castle, with
pieces for the title, the pages, the treasure rooms and the boss. They have the new strings already, but their notes will change.
I stopped working on "ashes".

## What every version needs, and is done

- **The string players** (`src/sound/strings/`). Each has a string that is worked out step by step: the bow drags it along until
  it slips back. The rest follows from that: the scratch at the start, the turn of the bow, the bright loud notes. A hand is
  never quite in time or in tune, slides to notes that are far away, and trembles only after a while. Wood of its own for violins,
  violas and celli.
- **They play live**, beside the game, so a slow frame can't hold up a note that they know of. They don't play back anything that
  was made before.
- **The hall** has a few walls that are nearly to be told apart, and then swims on for some four seconds, the low tones longest.
- **It follows the game**, always on a beat. An empty room has one or two voices. In a fight one voice after the other joins, sooner
  the harder it is, and the tempo stays the same. When the room is won, or the fight turns, all bows are lifted and few go on.
- **Warnings** make the music step back for 0.6 s, and now those of traps do as well. The traps with low warnings knock higher too, as
  the low strings covered them. Bells and pipes that were out of tune with the music are in tune now.

## Measured

- Each warning is 5 to 29 dB above the fullest fight, in the pitch where it stands out most. The faintest: the toaster (5 to 7), the
  tollcrab's toll (6), the quarterhand (6 to 13) and the eiderdowager's honk (7).
- The strings take about 5% of a core in an empty room, and 16% if every player plays at once, which no piece asks for. That is
  beside the game's own work. The piano is ready 0.8 s after the start, and was 2 s with the strings of before.
- They play in the built game over https or on this computer, from a file as in the packaged game, and in a page over plain http. A
  browser has no place beside the game for the last, so there they take their time from the game itself. `npm run dev:mac` is such a
  page: if the music stutters there, that is why.

## What is weak

- **I can't hear any of it.** I went by spectra, loudness and pitch, and by what is known of real strings.
- The solo violin is the most exposed, and the short strokes of the celli are the hardest to get right.
- All players of a group share two bodies of wood in the game. In the clips each has its own, so the clips sound a little richer.
- The packaged game itself I haven't started, only its page from a file in a browser.

## To change in AGENTS.md

"In `music/`, each part of a piece says from which color of the room on it plays along" is no longer true. Instead: "In `music/`, each
part of a piece says in which phase it is heard (calm, fight, won, apart), and after how many bars it joins. `strings/` has
the players, who are told notes and nothing else."
