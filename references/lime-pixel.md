# Lime pixel reel

`assets/lime-pixel/` and `scripts/` are inside the `reel-styles` skill folder. Other `assets/` paths are inside your
copy of the template, unless the text names another skill. The setup check is in `SKILL.md`.

One endless white canvas, one accent colour, pixel-edged type, and a camera that never cuts. The
energy comes from contrast: near-empty frames, then one huge word or one fast whip on the beat.

Use the style, not someone's reel. Write original copy and never reuse a creator's likeness, name,
branding or footage unless the user supplies it and has the right to use it.

## What is bundled

| File | Use |
|---|---|
| `assets/lime-pixel/index.html` | A complete 30 s, 1080x1920 film with six areas and no sound. Start here and replace the copy and beats. |
| `assets/lime-pixel/assets/pixelreel.js` | The animation helpers (`window.PR`). Reuse these instead of rewriting them. |
| `assets/lime-pixel/assets/fonts/` | `Limepixel.ttf` and its OFL licence. Keep the two together. |
| `assets/lime-pixel/sfx.py` | Writes the sound-effect clips so each file's loudest moment lands on its beat. Already set up for the video-shotcraft sounds (see Sound). |
| `scripts/check_setup.sh` | Lists the programs and skills that are missing. Installs nothing. |
| `scripts/make_pixel_font.py` | Turns another font into a pixel one: `python3 make_pixel_font.py in.ttf out.ttf --name MyPixel [--px 24]`. Needs fontTools and Pillow. The source font's licence must allow modified versions. |

## Workflow

1. Once the setup check passes, read the `hyperframes` skill. It holds the render contract and how to run
   its CLI. Without it this skill cannot make a video.
2. Settle the message. If the user gave no topic, choose a simple one and say so. Write 5-7 short
   lines: a hook, a turn, a list or question, the answer, proof, an end line. Aim for 2-5 words each;
   people read this while everything moves.
3. Create a HyperFrames project, then copy the contents of `assets/lime-pixel/` over it.
4. Choose the music and measure its tempo. Change the constant in `b = n => n * 0.48784` (seconds per
   beat, here 123 BPM) in `index.html` and `BEAT` in `sfx.py`. Everything is timed in beats, so the
   film follows.
5. Rewrite the areas and the timeline, one numbered block at a time.
6. Add sound (below), run `check`, and look at snapshots: frame 0, the middle and landing of **every**
   whip, and each settled frame. Still frames of whips are where this style breaks.
7. Render, then confirm size, length and loudness on the finished file.

## The look

- **Canvas:** pure `#fff`. No gradients, textures or panels. A cut-out subject gets a soft contact
  shadow so it does not float.
- **Colour:** text `#222`, secondary `#767676`, giant background words `#cfcfcf`, accent `#d4ff00`.
  Text on lime is black; lime text on white is unreadable, so lime is only ever a shape. If a brand
  needs another accent, swap the one colour rather than adding a second.
- **Type:** Limepixel, mostly lowercase, tracking about -0.035em. Pair one small line (about 76 px)
  with one hero word (about 200 px or more). The size gap is the style; medium sizes flatten it.
- **Punctuation:** the hero word ends in a lime square instead of a full stop.
- **Furniture:** partial lime corner brackets, tags tilted 6-12 degrees, lime bars with a pixel icon,
  chunky square pixels. Nothing has rounded corners except a real object such as a phone.
- **Subject:** the user's cut-out or product at the centre with the hero word just above or behind the
  head. With no footage, build a simple object in code, as the template does with its phone.
- **Phone screens:** make them look like a real video feed: a blocky background scene, a subject icon,
  heart, comment and share icons down the side, an invented @handle, caption bars and a progress line.
  A lone icon on a flat colour looks unfinished.

## The camera

All content sits in one `#world`, in areas at least a full screen apart. `PR.camera` moves the world:

```js
const cam = PR.camera(tl, "#world", [540, 960, 1]);   // world point at frame centre, zoom
cam.drift([540, 940, 1.05], 0, b(7.2));               // slow push while reading
cam.move([540, -1840, 1], b(7.2), b(0.9));            // whip, landing just after beat 8
cam.drift([540, -1855, 1.04], b(8.1), b(6));          // start the next drift where the move ends
```

- Whip for about 0.9 beat, then always drift. A still camera makes white frames look unfinished.
- Alternate directions: up, sideways, back, diagonal.
- Keep `data-motion-blur="on"` on the root; the blur is what sells the whip.
- Returning to an earlier area with something changed ties the film together.

## Beat vocabulary

Bring in something new at least every 2 s, landing on a beat. Drift alone does not count: once a line is
read, the scene needs another event. The template's examples: tags that get struck out and fall away, a
like with a running counter, and a wall of thumbnails that fills up and turns to hearts.

| Move | Helper | Notes |
|---|---|---|
| Hero word resolves from random glyphs | `PR.scramble(tl, q, at, dur)` | Hook and end card. About 1.5 beats. |
| Line appears word by word | `PR.words(tl, q, at, step)` | 0.25-0.5 beat per word. |
| Word builds letter by letter | `PR.grow(tl, q, at, step)` | For the key answer. |
| Tilted tag flies in, lands with ticks | `PR.tag(tl, q, landing, {rot, from, ticks})` | `landing` is the impact time. One or two per area. |
| Pixel stretches into a labelled bar | `PR.bar(tl, q, at)` | Needs `.fill` and `.lab`. Tilt one bar by 2-3 degrees. |
| Pixels burst round the subject | `PR.scatter(tl, q, at, {n, r, px})` | Once per film, on the answer. |
| Marker steps down a list | `PR.stepList(tl, q, times, gap)` | Active row large and dark, the rest a little smaller and grey but still readable. |
| Blocks between areas | `PR.trail(q, x, y, w, h, n, px)` | Gives whips something to streak past. Call before `PR.camera`. |

`PR.icon(name, color)` draws heart, heartLine, star, play, smile, bolt, cat, eye, triangle,
comment or share.

A dependable arc: hook with a scramble and tag in the first second; whip to bars; whip to a giant "?"
and stepping list; whip back for the answer with a scatter; a fast montage, one change per beat; pull
out to the end card and hold the last line for at least 2 s.

## Vertical frame rules

- Keep words people must read between y 168 and about y 1560. Let the visual (phone, columns, thumbnail
  wall) run on down to about y 1750-1850, so the bottom third is never empty. The app's own caption may
  cover that part, so put nothing essential there.
- Words people must read: 70 px or more after any scaling, and no lighter than `#767676`. Only decoration,
  such as the handle inside the phone, may be smaller, and never under 40 px.
- Frame 0 is the cover: it must already show the subject and a readable hook, not a half-scrambled word.
- The film must make sense muted.

## Sound

Music at a steady tempo plus short effects: a swoosh on each whip, a pop or snap when a tag or bar
lands, a click per list step, one bass hit on the answer and one on the end card. Give each kind of event its own
sound and rotate two or three swooshes; one effect repeated all film sounds cheap. Put the files in
`assets/sfx/`, give each a row in the `S` table in `sfx.py` (seconds from file start to its loudest moment,
length used, volume), edit the cues in beats, and run it. An effect whose *start* is on the beat sounds late, which
is why the script aligns the peak. Add the music as its own `<audio>` clip at about 0.6 volume.

### Where the sounds come from

No audio is bundled. If the `video-shotcraft` skill is installed, use its library without asking. From the
project folder (the one holding `index.html` and `sfx.py`), with `LIB` under the folder the setup check printed:

```bash
LIB=~/.claude/skills/video-shotcraft/assets/audio
mkdir -p assets/sfx
cp "$LIB"/sfx/transition/{air-woosh-quick,swoosh-quick,transition-snap,transition-soft,whoosh-fast,wind-swoosh-short}.mp3 assets/sfx/
cp "$LIB"/sfx/ui/{switch-light,switch-tap,ui-click-tone,ui-message-pop,ui-popup-dry,ui-select-click,ui-success-soft}.mp3 assets/sfx/
cp "$LIB"/sfx/impact/{bass-hit-futuristic,bass-hit-short}.mp3 "$LIB"/sfx/camera/click-camera.mp3 assets/sfx/
ffmpeg -y -ss 0.07 -t 30 -i "$LIB/bgm/house-vibez.mp3" -af "volume=-5dB,alimiter=limit=0.9:level=false" assets/music.wav
python3 sfx.py
```

`house-vibez` is 123 BPM, the template's tempo, and `sfx.py` already holds these effects' peaks. Then add:

```html
<audio id="music" class="clip" data-start="0" data-duration="30" data-track-index="10" data-volume="0.6" src="assets/music.wav"></audio>
```

For another track or effect, look in `$LIB/bgm` and `$LIB/sfx`, then re-measure the tempo or peak. Check its
row in `$LIB/ATTRIBUTION.md` first and avoid any marked 无法反查 or 来源待考 (source not traced), such as
`pop.mp3`. If the library is missing, ask the user for audio they have a licence for. Either way, tell
them where each sound came from, and never add the audio files to this skill's package.

Aim for -16 to -14 LUFS with a true peak at or below -1 dBTP.

If the render measures too quiet, lift the sound only and leave the picture alone (the template needs about +2.6 dB):

```bash
ffmpeg -i in.mp4 -c:v copy -af "volume=2.6dB,alimiter=limit=0.80:level=false" -c:a aac -b:a 256k -ar 48000 -movflags +faststart out.mp4
```

## Mistakes already made once

- **Empty white frame mid-whip.** Add `PR.trail` blocks between areas, and start the next area's giant
  word about half a beat *before* the camera lands. Small text can wait for the landing.
- **Neighbouring area peeking in.** Zooming out or drifting exposes more world; move areas further apart.
- **Slivers at a card edge.** Park off-screen cards well outside their mask, not flush with it.
- **Hero word too wide.** Pixel glyphs are wide. Measure at the largest drift zoom, not at zoom 1.
- **Giant "?" or word touching other text, or cut off at the left edge.** Measure the boxes at the largest
  drift zoom and leave a clear gap on every side.
- **Pixel burst over the words.** Put bursts behind the text layer.
- **Lime tag on a lime bar.** They merge. Keep lime shapes on white, grey or black.
- **`outside_safe_zone` or subcomposition warnings from `check`.** Expected for elements passing by
  during a whip. Confirm each is off-screen or moving, then accept it. Errors are never expected.
