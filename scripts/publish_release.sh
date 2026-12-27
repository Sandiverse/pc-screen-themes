#!/usr/bin/env bash
# Publishes release/ (made by `npm run assets -- --release <tag> --stage`) as GitHub release <tag>.
#
#   scripts/publish_release.sh <tag> check     verify the account only
#   scripts/publish_release.sh <tag>           create a DRAFT release with release/* (or upload missing files)
#   scripts/publish_release.sh <tag> publish   publish the draft, only if its files match release/ exactly, and
#                                              number the earlier versions of the files it replaces (names)
#   scripts/publish_release.sh <tag> names     only the numbering (version_names.mjs), for every release
#   scripts/publish_release.sh <tag> notes     replace an existing release's notes with release-notes/<tag>.md
#
# Notes come from release-notes/<tag>.md. Auth: GH_TOKEN if set, else the Sandiverse login stored in
# Git Credential Manager (never printed). It refuses to run as any account other than Sandiverse.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:?usage: publish_release.sh <tag> [check|publish|names|notes]}; MODE=${2:-upload}
REPO=Sandiverse/pc-screen-themes; NOTES=release-notes/$TAG.md; DIR=release
if [ -z "${GH_TOKEN:-}" ]; then
  export GCM_INTERACTIVE=never GIT_TERMINAL_PROMPT=0
  GH_TOKEN=$(printf 'protocol=https\nhost=github.com\nusername=Sandiverse\npath=%s.git\n\n' "$REPO" \
    | git credential fill 2>/dev/null | sed -n 's/^password=//p')
fi
[ -n "$GH_TOKEN" ] || { echo "no Sandiverse credential found"; exit 1; }
export GH_TOKEN
LOGIN=$(gh api user --jq .login)
[ "$LOGIN" = "Sandiverse" ] || { echo "token belongs to '$LOGIN', not Sandiverse: stopping"; exit 1; }
echo "authenticated as $LOGIN"
[ "$MODE" = check ] && exit 0

if [ "$MODE" = notes ]; then
  [ -f "$NOTES" ] || { echo "missing $NOTES"; exit 1; }
  gh release edit "$TAG" --repo "$REPO" --notes-file "$NOTES" >/dev/null
  echo "notes updated: $TAG"
  exit 0
fi

if [ "$MODE" = names ]; then exec node scripts/version_names.mjs --apply; fi

if [ "$MODE" = publish ]; then
  remote=$(gh release view "$TAG" --repo "$REPO" --json assets --jq '.assets[] | "\(.name) \(.size)"' | sort)
  local_=$(cd "$DIR" && for f in *; do echo "$f $(stat -c %s "$f")"; done | sort)
  if [ "$remote" != "$local_" ]; then
    echo "draft assets differ from $DIR/:"; diff <(echo "$local_") <(echo "$remote") | head; exit 1
  fi
  echo "all $(echo "$remote" | wc -l) assets match $DIR/ by name and size"
  gh release edit "$TAG" --repo "$REPO" --draft=false --latest >/dev/null
  gh release view "$TAG" --repo "$REPO" --json url --jq '"published: \(.url)"'
  node scripts/version_names.mjs --apply
  exit 0
fi

[ -f "$NOTES" ] || { echo "missing $NOTES"; exit 1; }
if ! gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
  gh release create "$TAG" --repo "$REPO" --draft --target main --title "$TAG" --notes-file "$NOTES" >/dev/null
fi
# upload what the release lacks (missing, or a different size), 50 files per call: a release can hold
# hundreds of GIFs, more than one command line takes, and a rerun after a failure resumes where it stopped
have=$(gh release view "$TAG" --repo "$REPO" --json assets --jq '.assets[] | "\(.name) \(.size)"')
todo=()
for f in "$DIR"/*; do
  grep -qxF "$(basename "$f") $(stat -c %s "$f")" <<< "$have" || todo+=("$f")
done
echo "${#todo[@]} of $(ls "$DIR" | wc -l) files to upload"
for ((i = 0; i < ${#todo[@]}; i += 50)); do
  gh release upload "$TAG" "${todo[@]:i:50}" --repo "$REPO" --clobber
  echo "  uploaded $(( i + 50 < ${#todo[@]} ? i + 50 : ${#todo[@]} )) / ${#todo[@]}"
done
gh release view "$TAG" --repo "$REPO" --json isDraft,assets --jq '"draft=\(.isDraft) assets=\(.assets | length)"'
