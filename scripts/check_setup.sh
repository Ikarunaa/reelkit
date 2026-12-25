#!/bin/sh
# Lists what reel-styles needs and does not find. Reads only; installs nothing.
# Exit 0: all found. Exit 1: something is missing.
missing=0
ok()   { echo "OK       $1"; }
miss() { echo "MISSING  $1"; missing=1; }

node_ok='const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=19)?0:1)'
if ! command -v node >/dev/null 2>&1; then miss "node (22.19 or newer)"
elif node -e "$node_ok"; then ok "node $(node -v)"
else miss "node (22.19 or newer; found $(node -v))"; fi

# Run them: Windows and a fresh Mac ship a python3 stub that only offers an install.
if python3 -c 'import sys; sys.exit(sys.version_info[0] != 3)' >/dev/null 2>&1; then ok "python3"
elif python -c 'import sys; sys.exit(sys.version_info[0] != 3)' >/dev/null 2>&1; then ok "python3 (run it as: python)"
else miss "python3"; fi

for t in ffmpeg ffprobe; do
  if "$t" -version >/dev/null 2>&1; then ok "$t"; else miss "$t"; fi
done

here=$(cd "$(dirname "$0")/../.." && pwd)
skill() { # name, file that proves it is usable
  for d in "$HOME/.claude/skills" "$here" "$PWD/.claude/skills"; do
    if [ -f "$d/$1/$2" ]; then ok "$1 skill: $d/$1"; return; fi
  done
  miss "$1 skill"
}
skill hyperframes scripts/plugin-cli.mjs
skill video-shotcraft assets/audio/bgm/house-vibez.mp3
exit $missing
