#!/bin/bash
# Looks after the standing cloud VMs: see .claude/skills/crew/SKILL.md.
#   scripts/crew.sh status [job]       who works, who sleeps, and how far main has moved since
#   scripts/crew.sh start <job> [wish] starts a VM for a job
#   scripts/crew.sh woke <job>         notes that it was sent a message, so that the watch leaves it alone
#   scripts/crew.sh watch              waits until there is something to do, and says what
set -u
cd "$(dirname "$0")/.." || exit 1

JOBS="ci tester critic tidy swift balance art boss-design"
CODE="src test e2e scripts package.json"
# Kept beside the branches, as all worktrees share them.
NOTES="$(git rev-parse --path-format=absolute --git-common-dir)/crew"
# After a message, a VM has so long to push something before it counts as asleep.
AWAKE_SECONDS=3600

skill_of() {
  case "$1" in
    critic) echo crew-playtester ;; tidy) echo crew-refactorer ;; swift) echo crew-optimizer ;;
    balance) echo crew-balancer ;; art) echo crew-art-director ;;
    boss-design) echo crew-boss-designer ;; *) echo "crew-$1" ;;
  esac
}
# How many commits of code may come into main before it is worth a new round.
patience_of() { case "$1" in ci | tester) echo 1 ;; *) echo 30 ;; esac; }
tip_of() { git rev-parse -q --verify "refs/remotes/origin/claude/$1"; }
note_of() { cat "$NOTES/$1.$2" 2>/dev/null; }
# The commits of code in main that the branch doesn't have.
behind_of() { git rev-list --no-merges --count "origin/claude/$1..origin/main" -- $CODE; }

# "none", "works" or "sleeps".
state_of() {
  local tip note
  tip=$(tip_of "$1") || { echo none; return; }
  case "$(git log -1 --format=%s "$tip")" in "Done: "*) ;; *) echo works; return ;; esac
  note=$(note_of "$1" woke)
  if [ "${note%% *}" = "$tip" ] && [ $(($(date +%s) - ${note##* })) -lt $AWAKE_SECONDS ]; then
    echo works
  else
    echo sleeps
  fi
}

check_job() {
  case " $JOBS " in *" ${1:-} "*) ;; *) echo "Which job? $JOBS" >&2; exit 1 ;; esac
}

status() {
  git fetch -q
  local job state
  for job in ${1:-$JOBS}; do
    state=$(state_of "$job")
    if [ "$state" = none ]; then
      printf '%-11s %-7s nothing pushed yet\n' "$job" "$state"
    else
      printf '%-11s %-7s %4s commits behind   %s\n' "$job" "$state" "$(behind_of "$job")" \
        "$(git log -1 --format='%ar: %s' "origin/claude/$job")"
    fi
  done
}

woke() {
  mkdir -p "$NOTES"
  echo "$(tip_of "$1" || echo none) $(date +%s)" >"$NOTES/$1.woke"
}

start() {
  local job=$1 wish=${2:-} name task
  name="$(basename "$PWD")-$job"
  git fetch -q
  if ! git cat-file -e "origin/main:.claude/skills/$(skill_of "$job")/SKILL.md" 2>/dev/null; then
    echo "Its skill isn't in main yet, where the VM would read it." >&2
    exit 1
  fi
  task="Your job on this game is \"$job\". Read .claude/skills/crew/brief.md and .claude/skills/$(skill_of "$job")/SKILL.md on origin/main, and do that job."
  [ -n "$wish" ] && task="$task The user wishes: $wish"
  tmux new-session -d -s "cloud-$name" \
    -e "CREW_NAME=vm-$name" -e "CREW_TASK=$task" \
    'claude --name "$CREW_NAME" --cloud "$CREW_TASK"; sleep 60' || exit 1
  woke "$job"
  echo "Started vm-$name. Its link: tmux capture-pane -p -t cloud-$name"
}

# Prints what there is to do now, if anything.
due() {
  local job tip news
  gh run list --branch main --limit 10 --json databaseId,conclusion,displayTitle \
    -q '.[]|select(.conclusion=="failure")|"\(.databaseId) \(.displayTitle)"' 2>/dev/null |
    while read -r id title; do
      grep -qx "$id" "$NOTES/failed" 2>/dev/null && continue
      echo "$id" >>"$NOTES/failed"
      echo "failed on main: $title (run $id)"
    done
  for job in $JOBS; do
    [ "$(state_of "$job")" = sleeps ] || continue
    tip=$(tip_of "$job")
    # What is in main already was looked at.
    if [ "$(note_of "$job" told)" != "$tip" ] && ! git merge-base --is-ancestor "$tip" origin/main; then
      echo "$tip" >"$NOTES/$job.told"
      echo "done $job: $(git log -1 --format=%h "$tip")"
    fi
    news=$(behind_of "$job")
    [ "$news" -ge "$(patience_of "$job")" ] && echo "behind $job: $news commits of code since its last round"
  done
}

watch() {
  mkdir -p "$NOTES"
  local found
  while :; do
    git fetch -q 2>/dev/null
    found=$(due)
    [ -n "$found" ] && { echo "$found"; return; }
    sleep 60
  done
}

case "${1:-status}" in
  status) [ -n "${2:-}" ] && check_job "$2"; status "${2:-}" ;;
  start) check_job "${2:-}"; start "$2" "${3:-}" ;;
  woke) check_job "${2:-}"; woke "$2" ;;
  watch) watch ;;
  *) sed -n '2,7p' "$0"; exit 1 ;;
esac
