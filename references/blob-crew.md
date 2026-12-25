# Blob crew reel

`assets/blob-crew/` and `scripts/` are inside the `reel-styles` skill folder. Other `assets/` paths are inside your
copy of the template, unless the text names another skill. The setup check is in `SKILL.md`.

One quiet canvas, one person who never leaves the chair, and mascots that do all the work around them.
The person is the anchor, so everything else can move fast without the viewer getting lost.

Use the style, not someone's reel. Write original copy and never reuse a creator's likeness, name,
mascots, branding, music or footage unless the user supplies it and has the right to use it.

## What is bundled

| File | Use |
|---|---|
| `assets/blob-crew/index.html` | A complete 30 s, 1080x1920 film in eight parts, with no sound. Start here and replace the copy and beats. |
| `assets/blob-crew/assets/blobreel.js` | The mascot, type, camera and effect helpers. Reuse these instead of rewriting them. |
| `assets/blob-crew/assets/subject.webm` | The seated character acting for the full 30 s, as a transparent video. |
| `assets/blob-crew/subject/` | The 3D scene behind that video. `acting.js` holds every pose, look, hand and blink, in beats. |
| `assets/blob-crew/render_subject.mjs` | Renders the character again (see Subject). Needs Chrome and FFmpeg. |
| `assets/blob-crew/sfx.py` | Writes the sound-effect clips so each file's loudest moment lands on its beat. |
| `scripts/check_setup.sh` | Lists the programs and skills that are missing. Installs nothing. |

## Workflow

1. Once the setup check passes, read the `hyperframes` skill. It holds the render contract and how to run
   its CLI. Without it this skill cannot make a video.
2. Settle the message. If the user gave no topic, choose a simple one and say so. Write 5-7 short lines:
   a problem, the feeling, the idea, the crew, what each one does, the payoff, an end line. Numbers in the
   copy are claims: use the user's real ones, or say plainly that they are placeholders.
3. Make a **new** project folder with the CLI's `init`, then copy the contents of `assets/blob-crew/` over
   it. If the folder name is taken, pick another: other sessions keep films here, and copying over one
   destroys it.
4. Choose the person (see Subject), then change copy, sizes and beats in `index.html`.
5. If beats moved or the character changed, change `subject/acting.js` to match, look at stills, then
   render the character again. Otherwise it reacts to things that are no longer there.
6. Add sound (see Sound).
7. Run `check --json` and fix every error. Take snapshots in the middle of each part and at 0, and look
   at them.
8. Render, set the loudness, and check the finished file: 1080x1920, 30 fps, the right length, has audio.

## The look

- **Canvas:** `--bg:#edebf0`, flat. No gradients, cards, grids or textures. No cuts: one scene throughout.
- **Colour:** ink `#0d0c10`, one accent `#f5143a`. To change the accent, change `--red` in `index.html`
  and `RED` in `blobreel.js` together, or the mascots' shadows and the type stop matching. Other colours
  belong only to the crew.
- **Type:** Inter 900, tracking about -0.055em, lower case. Pair huge with tiny: `.big` 172 px or
  `.mid` 116 over `.tiny` 68, side margins 104 px. The `.count` counter (64 px)
  uses JetBrains Mono 400. Full stops, commas and colons turn red by themselves in `split()`.
- **Giant word:** `.giant` sits behind the head (z 1, figure z 2), so the figure overlaps it. One short
  word, sized to fill the width: about 430 px for 4 letters, 320 for 6, 270 for 7. Small words go to
  both sides at top 470, above the shoulders; the giant word ends at about y 858.
- **Layout:** figure 1000x1000 at left 40, top 700; hook at top 300; soft shadow under the chair.

## Subject

The bundled character works for any topic. It types, slumps, looks at the mascots, points and drinks
coffee, because `subject/acting.js` says so on the same beats as the film. Edit there:

- `TRACKS`: one list per body part of `[start beat, value, ease length in beats]` (chair turn, lean, laptop
  lid, typing, head, smile, brows, eyes).
- `HANDS`: where each hand is, in the same form. `BLINKS`: the beats it blinks on. `HOOD`: clothing colours.

From the project folder, look at stills first, then render the full clip (about 4 minutes on a laptop):

```bash
node render_subject.mjs stills/ 2 11 28.3        # the numbers are beats, not seconds
node render_subject.mjs assets/subject.webm
```

`CHROME=<path>` points it at Chrome when that is not in the usual Mac place.

For the user's own person, use footage or a photo they supply and may use: seated, whole body, front-on,
cut out with `media-use` onto a square transparent canvas with the feet near the bottom edge. A
transparent video replaces `assets/subject.webm`. A photo replaces the `<video id="actor">` with an `<img>`;
it cannot act, so tell the user, and let the camera and the mascots carry the movement.

## Helpers

All take the timeline first and are loaded by the template. `b(n)` turns a beat number into seconds.

| Call | What it does |
|---|---|
| `split(el)` | Breaks text into letters. The template does it for every `.t` except `.giant`; reach them as `T.<id>`. |
| `typeOn(tl, chars, at, step, big)` / `peel(tl, chars, at, step)` | Letters arrive in a curved wave / peel away from the right. |
| `giant(tl, "#id", at, out)` | The red word punches in behind the head, and leaves at `out`. |
| `blob(tl, {color, seed, size, tri, x, y})` | A mascot. Chain `.pop .to .hop .blink .look .cross` on it. Give each one its own `seed` so they do not wobble in step. |
| `streak(tl, [x,y], [x,y], at)` | Red ink trail. Pair it with a `.to()` at the same time and over the same path. |
| `ring`, `squares`, `zap` | A wobbly landing ring; a cluster of small square outlines; electric lines that hide one phrase turning into another. |
| `roll(tl, chars, from, to, at, dur)` | Rolls a clock, in seconds, up or down. The template does not use it; only for a real number. |
| `camera(tl, "#world", [x,y,zoom])` | Returns `.move()` for a fast push and `.drift()` for the slow travel between pushes. They chain. |
| `clock(tl, seconds)` | Drives the wobble. Call it last, with the film's full length. |

## Beat plan

The template runs at 123 BPM, so a beat is 0.48784 s. With other music, change `b()` and `BEAT` in both
`sfx.py` and `subject/acting.js` together, then render the character again. Give the viewer something new every 2-4 s.

| Beats | Part | Main moves |
|---|---|---|
| 0-8 | the problem | hook on screen at frame 0, character types; cut, undo, cut again |
| 8-16 | the feeling | text peels off, giant "stuck", character slumps, night falls |
| 16-23 | the idea | lead mascot streaks in, character looks up at it |
| 23-28 | the crew | five more pop out into a row |
| 28-40 | what they do | one job per mascot, two beats each, done in front of the character, with a counter |
| 40-51 | the payoff | crew drops to the floor, laptop shuts, character sits back with a coffee |
| 51-58 | the call | "now go make", the call to action, crew gathers and hops |
| 58-61.5 | the loop | text peels, the hook returns and the camera ends on the frame 0 view |

For another length, cut or repeat jobs first. Change the root, `#actor` and audio durations, `clock()`,
the last `cam.drift`, the `30` in `sfx.py` and `LENGTH` in `acting.js` together, then render the
character again.

## Vertical rules

- Keep words and faces between y 168 and 1330; apps cover the rest. The crew may stand lower.
- Nothing under 28 px and no more than five words a line.
- Hold a support line for at least a second after its last letter arrives.
- Frame 0 is the cover, so it needs the full hook on it. The film must make sense on mute.

## Sound

The template ships silent because the audio belongs to other people. With `video-shotcraft` installed,
from the project folder:

```bash
LIB=~/.claude/skills/video-shotcraft/assets/audio
mkdir -p assets/sfx
cp "$LIB"/sfx/transition/{swoosh-quick,transition-snap,transition-soft,sweep-short}.mp3 \
   "$LIB"/sfx/ui/{ui-popup-dry,switch-light}.mp3 "$LIB"/sfx/impact/bass-hit-futuristic.mp3 assets/sfx/
ffmpeg -y -ss 0.07 -t 30 -i "$LIB/bgm/house-vibez.mp3" -af "volume=-5dB,alimiter=limit=0.9:level=false" assets/music.wav
```

Put this line just above the `<!--SFX-->` marker in `index.html`, then run `python3 sfx.py`:

```html
<audio id="music" class="clip" data-start="0" data-duration="30" data-track-index="10" data-volume="0.6" src="assets/music.wav"></audio>
```

- Cues in `sfx.py` are in beats. When you move an animation, move its cue and run it again; it replaces
  its own lines. For a new file, measure where its loudest moment is and add it to `PEAK`, `LEN` and `VOL`.
- Check the library's own licence notes before commercial use, and avoid its `pop.mp3`: its source is
  listed there as unconfirmed. Do not take the music from a reference reel.
- Aim for -16 to -14 LUFS with a true peak no higher than -1 dBTP. The template renders at about -17, so
  lift it, then measure again with `ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`:

```bash
ffmpeg -i in.mp4 -c:v copy -af "volume=2.8dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false:latency=true,aresample=48000" -c:a aac -b:a 256k -movflags +faststart out.mp4
```

## Mistakes to avoid

- **Mascots that only decorate.** Each must visibly do its job, with its prop in front of the character (z 5).
- **Invented numbers.** Hours saved, views, percentages: use the user's real ones or none.
- **Words that flash by.** Every word stays readable for at least half a second after it lands.
- **Timing the wrapper.** Put `class="clip"` and its times on the `<video>`, never on an element around it,
  or `check` reports `video_nested_in_timed_element`.
- **A camera that stops.** The canvas is empty, so a still frame looks frozen. Follow every `.move()`
  with a `.drift()`.
- **Clipped giant words.** Check the word at the camera's largest zoom, not at rest.
- **Tiny words on the chair.** Black on a dark chair disappears. Keep side words beside the head.
- **`text_occluded` on a giant word.** The overlap is intended: keep `data-layout-allow-occlusion` on it.
  `outside_safe_zone` and passing-overlap warnings are normal while things fly in; errors are not.
- **Everyone moving together.** Offset hops and blinks by a few hundredths, or alternate them.
- **More colours or effects per beat.** One main move per beat; the rest supports it.
