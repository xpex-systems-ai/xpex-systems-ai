"""Render educator introductions at original speed. Requires ffmpeg and DejaVu Sans.
Usage: python render.py NAME SOURCE.mp4 CAPTIONS.srt DESTINATION.mp4
Keep provider watermark and original framing. Website presentation, not social safe-zone certification.
"""
import subprocess,sys,re
name,source,captions,destination=sys.argv[1:]
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
# Brand: charcoal / warm gold. One temporary two-node diagram explains the specialty.
left,right=('IA','AUTOMAÇÃO') if name=='caio' else ('ENTENDER','APLICAR')
ass=captions+'.ass'
header="[Script Info]\nPlayResX: 720\nPlayResY: 1280\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,3,2,0,2,70,70,250,1\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
from pathlib import Path
events=[]
for block in Path(captions).read_text().strip().split('\n\n'):
 lines=block.splitlines()
 if len(lines)<3: continue
 start,end=lines[1].split(' --> ')
 def ts(t): return t.replace(',', '.')[:-1]
 events.append(f"Dialogue: 0,{ts(start)},{ts(end)},Default,,0,0,0,,"+' '.join(lines[2:]))
Path(ass).write_text(header+'\n'.join(events)+'\n')
filters=[f"drawbox=x=120:y=785:w=480:h=75:color=0x05090c@0.82:t=fill:enable='between(t,6.3,9.6)'",
f"drawtext=fontfile={font}:text='{left}':fontcolor=0xe6c681:fontsize=25:x=145:y=807:enable='between(t,6.3,9.6)'",
"drawbox=x=330:y=822:w=20:h=3:color=0xe6c681:t=fill:enable='between(t,7.4,9.6)'",
f"drawtext=fontfile={font}:text='{right}':fontcolor=white:fontsize=25:x=370:y=809:enable='between(t,7.4,9.6)'",
f"ass={ass}"]
subprocess.run(['ffmpeg','-y','-i',source,'-vf',','.join(filters),'-c:v','libx264','-crf','30','-preset','fast','-c:a','aac','-b:a','80k','-movflags','+faststart',destination,'-loglevel','error'],check=True)
