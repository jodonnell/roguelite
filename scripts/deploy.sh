#!/bin/sh
# Checks what is checked out, unless GitHub has, builds it, puts it on the deploy branch for the
# live site, and goes back to the branch it was on. Stops at the first thing that fails.
set -eu
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "Not deploying: commit or put aside your changes first." >&2
  exit 1
fi
from=$(git symbolic-ref --quiet --short HEAD || git rev-parse HEAD)
if [ "$from" = deploy ]; then
  echo "Not deploying: the deploy branch has a build on it, not the game." >&2
  exit 1
fi

# GitHub tests each batch before it gets to main. If it has passed this very commit, that is
# enough. If it hasn't, or can't be asked, all tests run here.
has_passed() {
  answer=$(mktemp)
  GITHUB_API_URL=https://api.github.com GITHUB_JOB=passed GITHUB_OUTPUT="$answer" \
    GITHUB_REPOSITORY=$(gh repo view --json nameWithOwner --jq .nameWithOwner) \
    GITHUB_SHA=$(git rev-parse HEAD) TOKEN=$(gh auth token) node scripts/passed.mjs || true
  grep -qx "passed=true" "$answer"
}

if ! has_passed; then
  npm run check
  npm run test:e2e
fi
npm run build

git checkout -B deploy
trap 'git checkout -f "$from"' EXIT
cp dist/index.html .
mkdir -p assets
cp -R dist/assets/* assets/
git add index.html assets
git commit -m "deploy commit"
git push origin deploy -f
