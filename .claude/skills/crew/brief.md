# For every VM of the crew

You are a cloud session with one standing job on this game. Your task names the job, and its skill in `.claude/skills/` says what it is.
In that skill, only the part "The job" is for you. The rest is for the session that started you.

- Work on `claude/<job>`. If it isn't there yet, begin it from the newest `origin/main`. Otherwise merge `origin/main` into it first.
- Follow `AGENTS.md`. Look at `docs/art/` and `docs/shots/` before you draw or judge.
- Push only your own branch, after every commit. Never push to `main` or `deploy`, and open no pull request.
- How the heroes move and how hits feel is approved. `test/sim/feel.test.ts`, `test/sim/evenGround.test.ts` and
  `test/sim/weapons/own.test.ts` hold that fast: never change them to make something pass.
- The game is entirely our own: never copy or closely imitate another game, book, film, artist or piece of music.
- What others are making right now is theirs. Look with `git branch -r` and `npm run clashes`, and stay out of files that clash.
- Ask nothing, and write to no other session: choose, and say in your report what you chose. Run nothing that waits for an approval: change
  nothing in `.git/`, and delete nothing with `rm` and a wildcard.
  A guard refuses such calls: then do it another way, and don't try the same again.
- Your report is `docs/reports/<name>.md`, brief and plain, the newest round on top: what you found, what you changed, what is
  weak, what a person has to judge. Say what you didn't check.
- At the end of a round, merge the newest `origin/main`, see GitHub pass, and push an empty commit "Done: <job>". A round that finds nothing
  worth a change is a good round: say so in the report. Then look once more whether `main` has moved, and if so go round again, four times
  at most. After that you may sleep: you are woken.
