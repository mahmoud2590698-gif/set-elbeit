#!/bin/bash
# Build a clean release zip: tracked files only (no .git, node_modules, dist, qa/output).
# Usage: qa/package.sh [output-dir]
set -euo pipefail
cd "$(dirname "$0")/.."
OUTDIR="${1:-qa/output}"
mkdir -p "$OUTDIR"
npm ci --silent
npm test
npx tsc --noEmit
npm run build
STAMP=$(date -u +%Y%m%d-%H%M%S)
SHORT=$(git rev-parse --short HEAD)
ZIP="$OUTDIR/set-elbeit-release-$SHORT-$STAMP.zip"
git archive --format=zip HEAD > "$ZIP"
# add the built dist as a separate ready-to-serve bundle
(cd dist && zip -q -r "$OLDPWD/$OUTDIR/set-elbeit-dist-$SHORT-$STAMP.zip" .)
echo "source: $ZIP"
echo "dist:   $OUTDIR/set-elbeit-dist-$SHORT-$STAMP.zip"
