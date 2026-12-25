# Morph World Reel

`assets/morph-world/` and `scripts/` are inside the `reel-styles` skill folder. Other `assets/` paths are inside your
copy of the template, unless the text names another skill. The setup check is in `SKILL.md`.

One sentence told across five colour worlds, with no plain cuts between them. A single object is always on
its way to becoming the next thing, so the viewer follows it instead of noticing the scene change. If you
can remove the object and the reel still flows, the morph isn't doing its job.

**Use the style, not someone's reel.** Write new copy and choose new objects for each project. Never copy a
creator's lines, name, likeness, branding or footage. Use a photo of a person only if the user supplies it
and has the right to. The template's figure is a drawn stand-in.

## What is bundled

| Path (in `assets/morph-world/`) | What it is |
|---|---|
| `index.html` | A finished 30-second, 1080x1920 reel, without its sound. Copy it and rewrite it |
| `assets/morphreel.js` | Helpers on `window.MR`, listed under "Moves" |
| `sfx.py` | Writes the sound-effect clips into `index.html` from cues given in beats |

`scripts/check_setup.sh` lists the programs and skills that are missing. It installs nothing.

## Workflow

1. **Once the setup check passes, read the `hyperframes` skill.** It has the render contract and the commands.
2. **Settle the message.** One problem, one turn, one payoff, in five short lines. Each world gets one line
   of at most six words, with one word that matters. If the user gave no topic, choose one and say so.
3. **Choose the morph chain before any layout.** Write it as a list, for example
   `tag -> streak -> arrow -> ball -> clock -> badge`. Each object must mean something in its own world (the
   arrow falls because work is stalled; the clock gives an hour back).
4. **Create a HyperFrames project** and copy the contents of `assets/morph-world/` into it. Keep the project's
   own `hyperframes.json`, `package.json` and `meta.json`.
5. **Set the tempo.** The template is cut at 123 BPM: `b = n => n*0.48784` in `index.html` and `BEAT` in
   `sfx.py`. For other music, change both to `60 / BPM`.
6. **Rewrite the numbered timeline blocks** one world at a time. If the user supplies a cut-out, replace the
   `<use href="#person"/>` figures with their transparent PNG in both bookend scenes.
7. **Add sound, then check.** Run `check` and fix every error. Take snapshots at the middle of *every* morph
   as well as each settled scene, and look at them.
8. **Render and confirm** the size, length and loudness of the file.

## The look

- **Worlds:** navy studio with a blue panel and pink glow; black with cold glass; red heat; moss green to
  lime; amber. One dominant colour each, and neighbours must contrast strongly. White type everywhere.
- **Type:** Inter. A light small line (50-110 px) above one heavy, tightly tracked hero word (250-420 px).
  The payoff word of a plain line is Playfair Display italic with a soft glow (`<em>`).
- **Depth:** background, type, then the person in front of the type, covering a little of the hero word but
  never enough to make it unreadable.
- **Small props:** outlined pill tag, tilted dark chip, a hand-drawn squiggle. Two or three per scene.
- **Texture:** grain, soft out-of-focus blobs, chunky pixels breaking up. Only in the middle worlds.

## Moves

| Move | How | Notes |
|---|---|---|
| Words from blur | `MR.resolve(tl,'#id',[b(2),b(2.5)])` | One time per word. The signature text move |
| Never still | `MR.drift(tl,'#s1 .cam',at,end,[1,1.06],[0,1])` | Every settled scene drifts |
| Prop lands | `MR.pop(tl,'#chip1',b(5),1,8)` | Small and blurred, overshoots, settles |
| Streak on a path | `MR.run(tl,'#esc',[[t,tail,head],...])` | Tail and head go from 0 to 1 along an SVG path |
| Pixel break-up | `MR.pixels(tl,'#px',at,{n,w,h,px})` | Covers the green world's arrival |
| Moss ball | `MR.moss('#ball')` | Seeded canvas texture, drawn once |
| World change | `cut(from,to,at)` | Local to `index.html`. Hide it under a whip or the object |
| Clutter | the `jobs`, `spots` and `at` lists | Cards arrive faster and faster, then implode |
| Object lands | the arrow drop at `b(17)` | The word arrives on the hit: shock ring, tile knocked, camera shake |
| Number tells the story | the call counter in scenes 1 and 5 | Climbs with the problem, drops with the fix |
| Living figure | the `FIGURE LIFE` block | Breathes and blinks; its pose changes between opening and ending |
| Negative flash | the grey whip near beat 36.8 | Three hard frames. Once per reel |

The arc that works for 30 seconds: problem (0-5.5 s), consequence (5.5-11), overload (11-19), fix (19-24),
opening scene again with the answer (24-30). Open close and blurred, then settle by about half a second.

## Vertical frame rules

- Keep words between y 168 and y 1330; app buttons and captions cover the rest.
- Nothing the viewer must read is under 28 px, including inside scaled cards.
- The reel must make sense with the sound off.
- The opening frame is blurred on purpose. Tell the user to pick a cover from about 2 seconds in.

## Sound

Steady music plus short effects: a swoosh on each whip, a dry pop when a word or prop lands, a click per
card, one snap on the turn, a bass hit on each hero word. Edit the cues in `sfx.py` in beats and run it. It
starts each file early so its *peak* is on the beat. Rotate two or three click sounds instead of repeating one,
and let repeated clicks build in volume. Silence the music just before the biggest hits: `STOPS` in `sfx.py`
lists the gaps in beats and writes `assets/music-stops.wav`. For a new effect, measure and set `PEAK`, `LEN`, `VOL`.

No audio is bundled. If the `video-shotcraft` skill is installed, use its library. From the project folder:

```bash
LIB=~/.claude/skills/video-shotcraft/assets/audio
mkdir -p assets/sfx
cp "$LIB"/sfx/transition/{swoosh-quick,transition-snap,transition-soft,sweep-short}.mp3 "$LIB"/sfx/ui/{ui-popup-dry,switch-light,switch-tap,switch-click-quick}.mp3 "$LIB"/sfx/impact/{bass-hit-futuristic,bass-hit-short}.mp3 assets/sfx/
ffmpeg -y -ss 0.07 -t 30 -i "$LIB/bgm/house-vibez.mp3" -af "volume=-5dB,alimiter=limit=0.9:level=false" assets/music.wav
python3 sfx.py
```

Then add the music just above `<!--SFX-->`:

```html
<audio id="music" class="clip" data-start="0" data-duration="30" data-track-index="10" data-volume="0.6" src="assets/music-stops.wav"></audio>
```

For any other file, check its row in `$LIB/ATTRIBUTION.md` and avoid rows marked 无法反查 or 来源待考 (source
not traced), such as `pop.mp3`. If the library is missing, ask the user for audio they have a licence for.
Tell them where each sound came from, and never add audio to this skill's package.

Aim for -16 to -14 LUFS with a true peak at or below -1 dBTP. If the render is quiet, lift the sound without
touching the picture, then measure again:

```bash
ffmpeg -i in.mp4 -c:v copy -af "volume=2.8dB,aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=false:latency=true,aresample=48000" -c:a aac -b:a 256k -movflags +faststart out.mp4
```

## Mistakes already made once

- **Arrowhead leaves its shaft when the arrow turns.** Rotate the group with `svgOrigin`, not a CSS origin.
- **A stray dot before a line draws itself.** Round caps show at zero length. Start the path at opacity 0.
- **Hero word touches the frame edge.** Measure it at the largest drift scale, not at scale 1.
- **Card labels too small once scaled.** Start at 34 px and shrink gently.
- **Empty frame in the middle of a whip.** Bring the next world in before the object leaves the frame.
- **A strip of the previous world at the frame edge during a shake.** Shake `.cam`, not the scene, while its
  scale leaves more overhang than the shake. Never let a visible scene drift below scale 1.
- **Shape disappears or lands in the wrong place.** Two elements shared an `id`. Figure symbols start with `p-`.
- **Peak over -1 dBTP after the lift.** A limit of 0.82 gave -0.9; 0.79 gave -1.4.
- **`outside_safe_zone`, group-selector and subcomposition warnings from `check`.** Expected for objects
  flying through. Confirm each one is moving or off-screen, then accept it. Errors are never expected.
