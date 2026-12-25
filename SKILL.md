---
name: reel-styles
description: >-
  Make vertical 30-second reels, shorts and TikToks in one of four ready-made looks, built in code with
  HyperFrames. Lime pixel: white canvas, pixel type, one acid-lime accent, whip camera. Blob crew: pale
  lavender canvas, seated cut-out person, big red word behind the head, wobbly blob mascots. Crimson
  pixel: white 3D object or bust in a red studio, giant white pixel words. Morph world: a new colour world
  per idea, one object morphing between them, blur-in words. Ships a working template, helpers and a
  beat-synced sound script for each. Use whenever the user asks for one of these looks by name or
  description, for a pixel-type, mascot, red-studio or morphing-transition reel, "another one like the
  sample", or a hook, tip or promo reel where they want to pick a style. Also use it to set up, install
  or check what this skill needs.
---

# Reel styles

Four looks, one workflow. Pick the look, check the setup, then follow that look's own guide.

## Pick the look

| Look | Best for | Guide | Template | Sample |
|---|---|---|---|---|
| Lime pixel | tips and hooks told with type alone | `references/lime-pixel.md` | `assets/lime-pixel/` | `examples/lime-pixel.mp4` |
| Blob crew | tool lists and friendly promos with a person and mascots | `references/blob-crew.md` | `assets/blob-crew/` | `examples/blob-crew.mp4` |
| Crimson pixel | dramatic hooks around one 3D object | `references/crimson-pixel.md` | `assets/crimson-pixel/` | `examples/crimson-pixel.mp4` |
| Morph world | a story or personal brand with several ideas in a row | `references/morph-world.md` | `assets/morph-world/` | `examples/morph-world.mp4` |

If the user named or described a look, use it. If not, suggest the best fit for their topic, name the other
three in one line, and let them choose.

Read only the chosen guide, in full, before building. Keep to one look per video: the helpers, beats and
loudness settings differ, so don't carry them from one look to another.

## First use: check the setup

This skill needs other tools, and a new user may have none of them. Before anything else, run this
from the user's project folder:

```bash
sh ~/.claude/skills/reel-styles/scripts/check_setup.sh
```

If everything is `OK`, say nothing about it and go to the chosen guide. A skill marked `MISSING` that is in
this session's skill list came from a plugin: count it as installed.

Otherwise, list only what is missing, with what each is for in plain words, and ask once whether to
install it. Install nothing before a yes.

| Missing | What it is for | Mac (Homebrew) | Windows |
|---|---|---|---|
| Node.js 22.19+ | runs HyperFrames | `brew install node` | `winget install OpenJS.NodeJS.LTS` |
| Python 3 | places the sound effects | `brew install python` | `winget install Python.Python.3.13` |
| FFmpeg (with ffprobe) | makes the video and audio files | `brew install ffmpeg` | `winget install Gyan.FFmpeg` |
| `hyperframes` skill | builds and renders the video; required | see below | see below |
| `video-shotcraft` skill | the ready-made music and effects | see below | see below |

- **Programs first,** because the skills install through Node. With no Homebrew, or on Linux, send the
  user to nodejs.org, python.org and ffmpeg.org; Linux package managers often carry an older Node.
- **`video-shotcraft`:** after the yes, run
  `npx -y skills add Vincentwei1021/video-shotcraft -g -a claude-code -y`. It is another author's skill,
  so say so when asking. If the user declines, the film still works: ask for audio they have a licence for.
- **`hyperframes`:** its own rules leave installation to the person, so do not run this one. Give them the
  command to run in a terminal:
  `npx skills add heygen-com/hyperframes --skill hyperframes hyperframes-cli hyperframes-registry media-use -g -a claude-code`

Then run the check again and report what it says. New programs may need a new terminal and new skills a new
Claude Code session; if so, ask the user to restart and repeat their request. If an install fails, show the
error and stop instead of working around it.

