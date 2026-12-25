"""Rewrites the SFX <audio> clips in index.html. Cues are in beats; each file starts early so its measured peak lands on the cue."""
import re, pathlib
BEAT=.48784
PEAK={"swoosh-quick":.336,"transition-snap":.107,"transition-soft":.453,"sweep-short":.457,"ui-popup-dry":.043,"switch-light":.067,"bass-hit-futuristic":.210,"bass-hit-short":.087,"switch-tap":.002,"switch-click-quick":.008}
LEN={"swoosh-quick":.78,"transition-snap":.57,"transition-soft":1.27,"sweep-short":.6,"ui-popup-dry":.3,"switch-light":.16,"bass-hit-futuristic":2.7,"bass-hit-short":1.05,"switch-tap":.12,"switch-click-quick":.2}
VOL={"swoosh-quick":.55,"transition-snap":.7,"transition-soft":.4,"sweep-short":.8,"ui-popup-dry":.8,"switch-light":1,"bass-hit-futuristic":.7,"bass-hit-short":.4,"switch-tap":.2,"switch-click-quick":.22}
C=[]
def add(n,*bs,vol=1): C.extend((x,n,vol) for x in bs)
add("swoosh-quick",.5,9.9,11.6,38.6); add("transition-soft",22.2,39.4,49.2)       # whips and world changes
add("ui-popup-dry",4,5,12.6,24,25,26,28,41,45,50.7,53.5,55)                      # words, tags and the badge land
add("switch-tap",6,7,8,56.5); add("switch-tap",43.4,43.8,44.2,44.6,45,45.4,vol=.6) # counter steps, clock ticks
CARDS=[30,31,31.8,32.5,33.1,33.6,34.1,34.5,34.9,35.2,35.5,35.8,36.1,36.4]          # three clicks in rotation, building
for i,x in enumerate(CARDS): add(("switch-light","switch-tap","switch-click-quick")[i%3],x,vol=.55+.45*i/13)
add("transition-snap",15,36.8,42.5); add("sweep-short",20.6,45.6)                  # turn, flash, strike, clock done
add("bass-hit-short",1.7,17); add("bass-hit-futuristic",17,52)                     # hook, "Stalled", "Free"

# The music stops just before the two big hits, then comes back on them.
STOPS=[(16.2,17),(51.1,51.95)]
import subprocess
here=pathlib.Path(__file__).parent
env="*".join(f"(1-clip((t-{x*BEAT:.3f})/.04,0,1)*(1-clip((t-{(y*BEAT-.012):.3f})/.012,0,1)))" for x,y in STOPS)
subprocess.run(["ffmpeg","-y","-v","error","-i",here/"assets/music.wav","-af",f"asetnsamples=64,volume='{env}':eval=frame:precision=float",here/"assets/music-stops.wav"],check=True)
ends={}; out=[]
for i,(bt,n,v) in enumerate(sorted(C)):
    s=max(0,bt*BEAT-PEAK[n]); d=min(LEN[n],30-s)
    lane=next(l for l in range(11,20) if ends.get(l,0)<=s); ends[lane]=s+d
    out.append(f'  <audio id="fx{i}" class="clip" data-start="{s:.3f}" data-duration="{d:.3f}" data-track-index="{lane}" data-volume="{VOL[n]*v:.3f}" src="assets/sfx/{n}.mp3"></audio>')
p=pathlib.Path(__file__).with_name("index.html"); h=p.read_text()
h=re.sub(r"<!--SFX-->(.*<!--/SFX-->)?",lambda m:"<!--SFX-->\n"+"\n".join(out)+"\n<!--/SFX-->",h,flags=re.S); p.write_text(h); print(len(out),"cues on lanes",sorted(ends))
