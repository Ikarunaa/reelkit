"""Rewrites the SFX <audio> clips in index.html. Cues are in beats; each file starts early so its measured peak lands on the cue."""
import re, pathlib
BEAT=.48784
# file: (seconds to its peak, length used, volume)
S={"swoosh-quick":(.336,.78,.55),"whoosh-fast":(.721,1.3,.9),"air-woosh-quick":(.241,.8,.35),"wind-swoosh-short":(.163,.7,.45),
"transition-snap":(.107,.57,.7),"transition-soft":(.453,1.27,.4),
"ui-message-pop":(.056,.5,.55),"ui-popup-dry":(.043,.3,.8),"ui-select-click":(.069,.4,.4),"ui-click-tone":(.001,.2,.5),"ui-success-soft":(.260,1.5,.4),
"switch-light":(.067,.16,1),"switch-tap":(.002,.3,.3),"click-camera":(.193,.35,1),"bass-hit-short":(.087,1.1,.45),"bass-hit-futuristic":(.210,2.7,.7)}
C=[]
add=lambda n,*bs:[C.append((x,n)) for x in bs]
add("swoosh-quick",7.65,38.55); add("whoosh-fast",25.55); add("transition-soft",14.55); add("air-woosh-quick",50.55)  # camera moves
add("ui-message-pop",1,22,33,54); add("ui-popup-dry",9.2,10.7,11.7,31,32)          # tags and bars land
add("transition-snap",3,4,5,6); add("click-camera",*range(42,49))                   # swipes; tile swaps on the beat
add("switch-light",18.5,19.5,20.5,*[28+i*.16 for i in range(6)],*[40.5+i*.26 for i in range(5)])
add("ui-click-tone",*[22.3+i*.44 for i in range(6)])                                # viewer columns refill
add("switch-tap",34,34.5,35); add("wind-swoosh-short",35.5)                         # tags struck out, then fall
add("bass-hit-short",36); add("ui-select-click",36.5,37,37.5)                       # the like, and its pulses
add("switch-light",*[55+i*.35 for i in range(0,9,2)]); add("ui-success-soft",59.5)  # wall fills, then turns to likes
add("bass-hit-futuristic",26,53)
ends={}; out=[]
for i,(bt,n) in enumerate(sorted(C)):
    pk,ln,vol=S[n]; s=max(0,bt*BEAT-pk); d=min(ln,30-s)
    lane=next(l for l in range(11,20) if ends.get(l,0)<=s); ends[lane]=s+d
    out.append(f'  <audio id="fx{i}" class="clip" data-start="{s:.3f}" data-duration="{d:.3f}" data-track-index="{lane}" data-volume="{vol}" src="assets/sfx/{n}.mp3"></audio>')
p=pathlib.Path(__file__).with_name("index.html"); h=p.read_text()
h=re.sub(r"<!--SFX-->(.*<!--/SFX-->)?",lambda m:"<!--SFX-->\n"+"\n".join(out)+"\n<!--/SFX-->",h,flags=re.S); p.write_text(h); print(len(out),"cues on lanes",sorted(ends))
