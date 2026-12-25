"""Rewrites the SFX <audio> clips in index.html. Cues are in beats; each file starts early so its measured peak lands on the cue."""
import re, pathlib
BEAT=.48784
PEAK={"swoosh-quick":.336,"transition-snap":.107,"transition-soft":.453,"sweep-short":.457,"pop":.037,"ui-popup-dry":.043,"switch-light":.067,"bass-hit-futuristic":.210}
LEN={"swoosh-quick":.78,"transition-snap":.57,"transition-soft":1.27,"sweep-short":.6,"pop":.47,"ui-popup-dry":.3,"switch-light":.16,"bass-hit-futuristic":2.7}
VOL={"swoosh-quick":.55,"transition-snap":.7,"transition-soft":.4,"sweep-short":.8,"pop":.5,"ui-popup-dry":.8,"switch-light":1,"bass-hit-futuristic":.7}
C=[]
add=lambda n,*bs:[C.append((x,n)) for x in bs]
add("swoosh-quick",7.9,14.9,41); add("transition-soft",.3,26.6,50.1)      # whips and white wipes
add("transition-snap",2,3,4,17,18.5,27,28,33,37,38.5,50.3,51.1,51.9,53)   # word swaps, hard cuts, camera knocks
add("sweep-short",33)                                                     # arrow swallows the frame
add("pop",8.3,9.3,10,10.25,10.5,10.75,11,15.4,15.9,16.4,16.9,23,29,57,59,*[41.6+i*1 for i in range(8)]); add("ui-popup-dry",22,24,25,30,34,35,49.2)
add("switch-light",35.05,35.55,37.05,55,*[12.8+i*.4 for i in range(4)],*[18.6+i*.27 for i in range(4)])  # strike-outs, flickers, lines draw
add("bass-hit-futuristic",5.7,22,55)
ends={}; out=[]
for i,(bt,n) in enumerate(sorted(C)):
    s=max(0,bt*BEAT-PEAK[n]); d=min(LEN[n],30-s)
    lane=next(l for l in range(11,20) if ends.get(l,0)<=s); ends[lane]=s+d
    out.append(f'  <audio id="fx{i}" class="clip" data-start="{s:.3f}" data-duration="{d:.3f}" data-track-index="{lane}" data-volume="{VOL[n]}" src="assets/sfx/{n}.mp3"></audio>')
p=pathlib.Path(__file__).with_name("index.html"); h=p.read_text()
h=re.sub(r"<!--SFX-->(.*<!--/SFX-->)?",lambda m:"<!--SFX-->\n"+"\n".join(out)+"\n<!--/SFX-->",h,flags=re.S); p.write_text(h); print(len(out),"cues on lanes",sorted(ends))
