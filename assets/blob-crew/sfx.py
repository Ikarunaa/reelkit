"""Rewrites the SFX <audio> clips in index.html. Cues are in beats; each file starts early so its measured peak lands on the cue."""
import re, pathlib
BEAT=.48784
PEAK={"swoosh-quick":.336,"transition-snap":.107,"transition-soft":.453,"sweep-short":.457,"ui-popup-dry":.043,"switch-light":.067,"bass-hit-futuristic":.210}
LEN={"swoosh-quick":.78,"transition-snap":.57,"transition-soft":1.27,"sweep-short":.6,"ui-popup-dry":.3,"switch-light":.16,"bass-hit-futuristic":2.7}
VOL={"swoosh-quick":.55,"transition-snap":.7,"transition-soft":.4,"sweep-short":.8,"ui-popup-dry":.8,"switch-light":1,"bass-hit-futuristic":.7}
C=[]
add=lambda n,*bs:[C.append((x,n)) for x in bs]
add("switch-light",4,5,6,7,30.4,30.73,31.06)
add("swoosh-quick",5,12,28.85,36.5)
add("sweep-short",16.3,38.5)
add("transition-soft",34.5,40)
add("ui-popup-dry",*[24+i*.5 for i in range(6)],38.85,55)
add("transition-snap",22,29.35,58.4)
add("bass-hit-futuristic",10,42.6,52.6)
ends={}; out=[]
for i,(bt,n) in enumerate(sorted(C)):
    s=max(0,bt*BEAT-PEAK[n]); d=min(LEN[n],30-s)
    lane=next(l for l in range(11,20) if ends.get(l,0)<=s); ends[lane]=s+d
    out.append(f'  <audio id="fx{i}" class="clip" data-start="{s:.3f}" data-duration="{d:.3f}" data-track-index="{lane}" data-volume="{VOL[n]}" src="assets/sfx/{n}.mp3"></audio>')
p=pathlib.Path(__file__).with_name("index.html"); h=p.read_text()
h=re.sub(r"<!--SFX-->(.*<!--/SFX-->)?",lambda m:"<!--SFX-->\n"+"\n".join(out)+"\n<!--/SFX-->",h,flags=re.S); p.write_text(h); print(len(out),"cues on lanes",sorted(ends))
