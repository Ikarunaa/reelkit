# reelkit

A Claude Code skill that makes vertical reels (1080x1920) in four looks. Each comes with a working 30-second template.

| Look | What it is | Sample |
|---|---|---|
| Lime pixel | white canvas, big pixel type, one lime accent, a whipping camera | [Watch](examples/lime-pixel.mp4) |
| Blob crew | pale canvas, a seated character, big red words, blob mascots | [Watch](examples/blob-crew.mp4) |
| Crimson pixel | a white 3D object in a red studio with giant pixel words | [Watch](examples/crimson-pixel.mp4) |
| Morph world | a new colour world for each idea, with one object morphing between them | [Watch](examples/morph-world.mp4) |

## Install

You need [Claude Code](https://claude.com/claude-code) and [Git](https://git-scm.com). While this repository is private, you also need to be invited to it and signed in to GitHub.

1. Open a terminal (PowerShell on Windows) and run:

   ```
   git clone https://github.com/Ikarunaa/reelkit.git "$HOME/.claude/skills/reelkit"
   ```

2. Add the four style names to the `/` menu.

   Mac:

   ```
   cp -R "$HOME/.claude/skills/reelkit/styles/" "$HOME/.claude/skills/"
   ```

   Windows (PowerShell):

   ```
   Copy-Item "$HOME/.claude/skills/reelkit/styles/*" "$HOME/.claude/skills/" -Recurse -Force
   ```

3. Start a new Claude Code session in the folder where you want your videos.

4. Ask Claude:

   > Check what the reelkit skill needs and help me install it.

   Claude lists what is missing and asks before it installs anything. You run the HyperFrames command yourself.

### What it needs

| Tool | What it is for | Mac ([Homebrew](https://brew.sh)) | Windows |
|---|---|---|---|
| Node.js 22.19 or newer | runs HyperFrames | `brew install node` | `winget install OpenJS.NodeJS.LTS` |
| Python 3 | places the sound effects | `brew install python` | `winget install Python.Python.3.13` |
| FFmpeg | makes the video and audio files | `brew install ffmpeg` | `winget install Gyan.FFmpeg` |

It also uses two skills by other authors. Install these after Node.js:

- **HyperFrames** (required) builds and renders the video:

  ```
  npx skills add heygen-com/hyperframes --skill hyperframes hyperframes-cli hyperframes-registry media-use -g -a claude-code
  ```

- **video-shotcraft** has the ready-made music and sound effects. Without it, use your own audio:

  ```
  npx -y skills add Vincentwei1021/video-shotcraft -g -a claude-code -y
  ```

Open a new terminal and a new Claude Code session after installing. To check the setup yourself on a Mac:

```
sh "$HOME/.claude/skills/reelkit/scripts/check_setup.sh"
```

## Use

Type `/reelkit` and pick a name, then add your topic:

| Name | What it does |
|---|---|
| `/reelkit` | helps you choose a look |
| `/reelkit-lime-pixel` | goes straight to lime pixel |
| `/reelkit-blob-crew` | goes straight to blob crew |
| `/reelkit-crimson-pixel` | goes straight to crimson pixel |
| `/reelkit-morph-world` | goes straight to morph world |

Or ask in plain words:

> Make a 30-second lime pixel reel about three mistakes people make when editing reels.

Not sure which look? Describe your topic and Claude suggests one.

## Update

```
git -C "$HOME/.claude/skills/reelkit" pull
```

Then repeat install step 2 to refresh the style names.

## Notes

- Tested on a Mac. Not yet tested on Windows.
- The music and sound effects are not included as separate files. Check their licences before you publish a video.
- The music in the four sample clips is "House Vibez" by Lily J, from [Mixkit](https://mixkit.co/license/), under its Stock Music Free License.
- The crimson pixel sample also uses a short pop effect whose source is unconfirmed. Don't reuse that clip's audio commercially.
- The pixel font has its own licence: [OFL.txt](assets/lime-pixel/assets/fonts/OFL.txt).
- This replaces the four separate skills (`lime-pixel-reel`, `blob-crew-reel`, `crimson-pixel-reel`, `morph-world-reel`). You only need this one.
