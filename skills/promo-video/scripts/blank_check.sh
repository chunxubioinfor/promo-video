#!/bin/bash
# Flag near-uniform (blank) frames and frozen runs longer than [max_freeze] seconds (default 0.67). Exit 1 if any
# blank frame falls outside the allowed ranges.
# Usage: blank_check.sh video.mp4 [max_freeze_seconds] [allowed "t0-t1,t2-t3"]
#   allowed: time ranges (seconds) where a plain frame or a hold is intended (e.g. a solid title card, a deliberate
#   still beat); frames there are reported but don't fail the check. Reads the video's real fps (30 and 60 both work).
set -euo pipefail
. "$(dirname "$0")/env.sh"
V="$1"; FPS=$(fps "$V"); MAXS="${2:-0.67}"; ALLOW="${3:-}"; MAXF=$(python3 -c "print(round(float('$MAXS') * $FPS))")
# raw gray frames go out through image2pipe (Remotion's minimal ffmpeg has no rawvideo muxer)
FF -i "$V" -vf scale=36:45,format=gray -c:v rawvideo -f image2pipe - | python3 -c "
import sys, statistics
buf = sys.stdin.buffer.read(); n = 36 * 45; frames = [buf[k:k + n] for k in range(0, len(buf) - n + 1, n)]
if not frames: sys.exit('no frames decoded')
allow = [tuple(map(float, r.split('-'))) for r in '$ALLOW'.split(',') if r.strip()]
ok = lambda k: any(a <= k / $FPS <= b for a, b in allow)
blank = [k for k, f in enumerate(frames) if statistics.pstdev(f) < 2.5]
runs, start = [], 0
for k in range(1, len(frames) + 1):
    if k == len(frames) or max(abs(a - b) for a, b in zip(frames[k], frames[k - 1])) > 1:
        if k - start > $MAXF: runs.append((start, k - 1))
        start = k
bad = [k for k in blank if not ok(k)]
tag = lambda k: f'f{k} ({k/$FPS:.2f}s)' + (' [allowed]' if ok(k) else '')
print(f'{len(frames)} frames checked at $FPS fps')
print('blank frames:', [tag(k) for k in blank] or 'none')
print(f'frozen runs > $MAXS s:', [f'f{a}-f{b} ({a/$FPS:.2f}-{b/$FPS:.2f}s)' + (' [allowed]' if ok(a) and ok(b) else '') for a, b in runs] or 'none')
sys.exit(1 if bad else 0)
"
