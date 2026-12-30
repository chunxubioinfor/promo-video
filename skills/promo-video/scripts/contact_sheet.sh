#!/bin/bash
# A grid of frames every [interval] seconds (default 1), each labelled with its time and frame number → PNG.
# Usage: contact_sheet.sh video.mp4 out.png [interval_seconds]
set -euo pipefail
. "$(dirname "$0")/env.sh"
V="$1"; OUT="$2"; STEP="${3:-1}"
FPS=$(fps "$V"); TMP="$(mktemp -d)"; DUR=$(FP -show_entries format=duration -of csv=p=0 "$V")
cells=""
for t in $(python3 -c "import sys; d,s=float(sys.argv[1]),float(sys.argv[2]); n=int(d/s); print(' '.join(f'{k*s:.2f}' for k in range(n+1) if k*s < d-0.02))" "$DUR" "$STEP"); do
  FF -y -ss "$t" -i "$V" -frames:v 1 -vf scale=270:-1 "$TMP/$t.png"
  cells+="<figure><img src='$t.png'><figcaption>${t}s · f$(python3 -c "print(round($t*$FPS))")</figcaption></figure>"
done
n=$(ls "$TMP"/*.png | wc -l | tr -d " "); rows=$(( (n + 5) / 6 ))
cat > "$TMP/sheet.html" <<HTML
<!doctype html><meta charset=utf-8><style>body{margin:0;background:#222;font:14px Menlo,monospace;color:#ddd;display:grid;grid-template-columns:repeat(6,280px);gap:6px;padding:8px}
figure{margin:0}img{width:270px;display:block;border:1px solid #444}figcaption{padding:2px 0 4px}</style>$cells
HTML
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1730,$((rows * 370 + 20)) --virtual-time-budget=2000 \
  --allow-file-access-from-files --screenshot="$OUT" "file://$TMP/sheet.html" 2>/dev/null
rm -rf "$TMP"; echo "$OUT ($n frames, every ${STEP}s)"
