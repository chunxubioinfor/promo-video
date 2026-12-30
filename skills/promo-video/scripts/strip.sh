#!/bin/bash
# Frames of a video at chosen times, or chosen frame numbers, in one labelled grid (check cuts frame by frame).
# Usage: strip.sh video.mp4 out.png [cols] -- t1 t2 ...    (times in seconds)
#        strip.sh video.mp4 out.png [cols] -f f1 f2 ...    (frame numbers; consecutive frames around a cut)
set -euo pipefail
. "$(dirname "$0")/env.sh"
V="$1"; O="$2"; shift 2
COLS=4; case "${1:-}" in --|-f) ;; *) COLS="$1"; shift;; esac
MODE="$1"; shift
FPS=$(fps "$V"); TMP=$(mktemp -d); HTML="$TMP/s.html"
echo "<!doctype html><meta charset=utf-8><body style='margin:0;background:#1d1d1d;font:15px monospace;color:#ddd'><div style='display:grid;grid-template-columns:repeat($COLS,270px);gap:6px;padding:6px'>" > "$HTML"
k=0
for x in "$@"; do
  if [ "$MODE" = "-f" ]; then t=$(awk -v f="$x" -v r="$FPS" 'BEGIN{printf "%.4f", (f+0.25)/r}'); label="f$x"; else t="$x"; label="${x}s"; fi
  FF -y -ss "$t" -i "$V" -frames:v 1 "$TMP/$k.png"
  echo "<div><img src='$k.png' style='width:270px;display:block'><div style='padding:2px 0'>$label</div></div>" >> "$HTML"
  k=$((k+1))
done
echo "</div>" >> "$HTML"
ROWS=$(( (k + COLS - 1) / COLS ))
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=$((COLS*276+6)),$((ROWS*364+6)) --screenshot="$O" "file://$HTML" 2>/dev/null
rm -rf "$TMP"; echo "$O"
