#!/usr/bin/env bash
set -euo pipefail

commit=$(git rev-parse --verify HEAD)
release_dir=$(mktemp -d)
trap 'rm -rf "$release_dir"' EXIT

git archive "$commit" | tar -x -C "$release_dir"
printf '%s\n' "$commit" > "$release_dir/.build-commit"
printf 'Deploying committed revision %s\n' "$commit"
cd "$release_dir"
aws amplifygen3 deploy "$@"
