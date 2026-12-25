# Crimson pixel reel

`assets/crimson-pixel/` and `scripts/` are inside the `reel-styles` skill folder. Other `assets/` paths are inside your
copy of the template, unless the text names another skill. The setup check is in `SKILL.md`.

A short hook-to-payoff reel: one white object in a red room, one word at a time, cut on the beat.

Use the style, not someone's reel. Write original copy and never reuse a creator's likeness,
name, branding or footage unless the user supplies it and has the right to use it.

## What is bundled

| File | Use |
|---|---|
| `assets/crimson-pixel/index.html` | Working 30 s composition, 1080x1920, 123 BPM. Copy, then edit |
| `assets/crimson-pixel/assets/studio.js` | The 3D set, drawn in two passes so type sits between set and subject |
| `assets/crimson-pixel/sfx.py` | Rewrites the sound-effect clips from a cue list in beats |
| `assets/crimson-pixel/assets/fonts/` | Limepixel pixel font (OFL licence included) |
| `assets/crimson-pixel/assets/*.min.js` | Local GSAP and Three.js, so renders need no network |
| `scripts/check_setup.sh` | Lists the programs and skills that are missing. Installs nothing. |

## Workflow

1. Once the setup check passes, read the `hyperframes` skill. It holds the render rules and the CLI launcher.
2. Settle the topic, the payoff line and the music. If the user gave none, choose and say so.
3. Copy `assets/crimson-pixel` to a new project folder. Never edit the bundled copy or an older project.
4. Write the words against the arc below, then set `b(n)`'s seconds-per-beat to the music
   (60 / BPM) in `index.html` and `BEAT` in `sfx.py`. A new length also needs the root
   duration, clip durations and the `30` in `sfx.py`.
5. Swap the subject in `studio.js` (block marked "Swap this block for another white object"),
   then retune `pin`, `cam`, `droop` and `light` in `window.STUDIO`.
6. Add audio (below), run `check`, and look at snapshots of every scene and every transition.
7. Render, then view frames from the finished file and measure loudness.

## The look

- Floor `#c10f1e`, wall `#8a0c18`, panel `#12060a`, page black `#0a0406`, subject `#f4f1ee`,
  accent coral `#ff5247`. Coral is rare: one accent per scene.
- Soft white key light, coral rim, blurred window pattern on the wall. The subject is always
  white and stands on a white block.
- Studio words are 300-380 px pixel type, partly hidden by the subject. Keep enough of each
  word clear to read it: short words, 5 letters at most at full size.
- Interlude type fills the frame too: 330-440 px words, stacked if the line is longer. A small
  line alone on black reads as empty.
- Model the subject properly: rounded edges, enough segments, soft light. Hard-edged boxes look
  like a placeholder.
- Every frame is one idea. No gradients on type, no drop shadows, no rounded cards.

## Arc and beats

| Beats | Scene | What happens |
|---|---|---|
| 0-8 | Studio | Question hook, one word per beat. First word is there on frame 0. Subject reacts on the last word |
| 7.6 | Carry | White square grows out of the word and whips sideways across the cut |
| 8-15 | Black | A list of five notes builds up; all but one are struck out in coral |
| 15-27 | Nodes | Squares fly into a ring, thin lines draw, the ring turns, the centre goes coral and pulses |
| 26-33 | White wipe | Band opens to full white; the answer in huge black type, then the scene inverts to black and a coral arrow grows until it fills the frame, which is the cut |
| 33-41 | Second angle | Hard cut, closer camera, no panel; big word behind, small words stacked lower right |
| 41-50 | Grid | Repetition: squares fill a grid, the last one coral |
| 50-53 | White wipe | Turn line, one word per row, stacked |
| 53-61.5 | Studio | Payoff: the object changes state, brackets slide in, slow pull-out and hold |

For a 7-15 s cut keep: studio hook, black, nodes, white answer, studio payoff.

## Motion

Use the helpers already in `index.html`:

- `swap` - words replace each other in place, each with its own four corner dots.
- `flyIn` - dots or brackets arrive with two ghost echoes that catch up.
- `wipe` - white band with a see-through leading edge.
- `line` - words appear one by one while the line recentres.
- `show` - scene on/off by opacity. Never tween display or visibility on a `.clip`.

Moves start fast and settle hard (`expo.out`, `power4.out`). The camera never fully stops:
a whip in, a slow pull, a small push on the last word. Motion blur is on at the root.
On every held shot something also moves on the beat: a small punch-in, a pulse, a strike-out.

Everything must be a pure function of time. `studio.js` draws from the `hf-seek` time; use
`hash` for scatter, never `Math.random()` or a clock.

## Vertical rules

- Keep reading text between y 168 and y 1330, and nothing under 28 px.
- Frame 0 must work as the cover, and the story must make sense muted.

## Sound

No audio is bundled: use files the user has a licence for, and tell them where each came from.
The `video-shotcraft` skill has every effect named in `sfx.py`, under `assets/audio/sfx/`, and music under
`assets/audio/bgm/`.

- Music: its own `<audio id="music" class="clip">` at about 0.6 volume, matched to `b(n)`.
- Effects: put files in `assets/sfx/`, set `PEAK`, `LEN` and `VOL` in `sfx.py` for your files,
  then run `python3 sfx.py`. `PEAK` is the loudest moment, so the hit lands on the cue.
- Whooshes on whips and wipes, snaps on word swaps, pops on squares, one low hit on the
  subject's reaction and one on the payoff.
- Cut the music for about 0.4 s right before the biggest hit, so the hit lands harder. For
  the sample's hit at 26.82 s:
  `ffmpeg -i music.wav -af "asetnsamples=256,volume=0:enable='between(t,26.4,26.82)'" music-drop.wav`
- Target -16 to -14 LUFS with true peak at or below -1 dBTP. If the mix is quiet, raise it
  without re-rendering, changing the gain to suit:

```bash
ffmpeg -i in.mp4 -c:v copy -af "aresample=192000,volume=2.6dB,alimiter=limit=0.8:level=false:attack=2:release=60,aresample=48000" -c:a aac -b:a 320k -movflags +faststart out.mp4
```

## Mistakes already made once

- `text_occluded` on a word meant to sit behind the subject: the `data-layout-allow-*`
  attributes must be on the text element itself, not on a parent.
- The second angle clips long words on the left as it lands. Reduce the size or start the
  camera further back, and check the first quarter second.
- Small words beside the subject wrap or run into it. Use `white-space: nowrap` and check
  against the subject at the end of the camera move, not only at the start.
- `outside_safe_zone` warnings on words that are readable in the snapshots are expected.
  Errors are not.
