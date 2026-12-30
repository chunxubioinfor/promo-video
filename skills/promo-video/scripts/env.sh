# Sourced by the QA scripts. Finds ffmpeg/ffprobe (system install first, else Remotion's bundled binaries in the
# current project's node_modules) and a headless-capable Chrome. Override with FFMPEG, FFPROBE, CHROME.
_bundled() { ls -d "${PROJECT:-$PWD}"/node_modules/@remotion/compositor-*/ 2>/dev/null | head -1; }
if [ -z "${FFMPEG:-}" ]; then
  if command -v ffmpeg >/dev/null; then FFMPEG=ffmpeg; FFPROBE=${FFPROBE:-ffprobe}
  elif B=$(_bundled) && [ -n "$B" ]; then FFMPEG="${B}ffmpeg"; FFPROBE="${B}ffprobe"; export DYLD_LIBRARY_PATH="$B" LD_LIBRARY_PATH="$B"
  else echo "ffmpeg not found: install it, or run from a Remotion project (node_modules/@remotion/compositor-*)" >&2; exit 2; fi
fi
FF() { "$FFMPEG" -hide_banner -loglevel error "$@"; }
FP() { "$FFPROBE" -hide_banner -loglevel error "$@"; }
fps() { FP -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$1" | head -1 | awk -F/ '{print $1/$2}'; }  # 30, 60, …
if [ -z "${CHROME:-}" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" \
           "$(command -v google-chrome 2>/dev/null)" "$(command -v chromium 2>/dev/null)" "$(command -v chromium-browser 2>/dev/null)"; do
    [ -n "$c" ] && [ -x "$c" ] && CHROME="$c" && break
  done
fi
