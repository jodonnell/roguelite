# The guard of the cloud VMs

- `rm -f <folder>/*` was not refused: it ran, printed nothing, and both empty files were gone. It waited for no approval.
- `echo $CLAUDE_CODE_REMOTE` says `true`.
- This doesn't settle whether the guard works: the session started on a branch with it, but I had switched to
  `claude/secrets-2` before the test, where neither `scripts/cloud-guard.mjs` nor its hooks in `.claude/settings.json` were.
- To know, test it in a session that is still on a branch with both files. As told, I didn't try again.
