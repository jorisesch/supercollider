#!/bin/bash
# Renders and packages listening round 06 (double-click in Finder, or run from a shell).
cd "$(dirname "$0")/../../../.." || exit 1
mkdir -p audio/listening-round/06-bangers audio/listening-round/06-drums
LOG=audio/listening-round/06-render.log
{
  date
  for study in bangers drums; do
    perl -e 'alarm 420; exec @ARGV' /Applications/SuperCollider.app/Contents/MacOS/sclang -D \
      infinite/experiments/dj/round-06/render.scd "$PWD/audio/listening-round/06-$study" "$study"
    echo "RENDER $study EXIT $?"
    python3 infinite/experiments/dj/package-audition.py "audio/listening-round/06-$study" "06-$study"
    echo "PACKAGE $study EXIT $?"
  done
  echo "ALL DONE"
} > "$LOG" 2>&1
