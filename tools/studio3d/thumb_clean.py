# thumb_clean.py dir time "LINE1|LINE2" out.jpg [dx] : clean 3D frame (no karaoke/label), camera a bit closer, big word at the bottom
import sys,json,subprocess,os,random
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
d,t,txt,out=sys.argv[1:5]; S='/home/claude/studio/'
subprocess.run(['python3','../scripts/3d/timeline.py','spec.json',t,str(float(t)+.04),'/tmp/th.json'],cwd=S+d,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
f=json.load(open('/tmp/th.json'))[0]; f['kara']=None; f['word']=None; f['pose'].update(blink=0,beak=.75)
w=S+'scripts/3d'; subprocess.run(['node','still.mjs',json.dumps([f])],cwd=w,env={**os.environ,'PORT':str(random.randint(8900,8990))},check=True,stdout=subprocess.DEVNULL)
im=ImageEnhance.Color(Image.open(w+'/still_0.jpg').convert('RGB').resize((1280,720))).enhance(1.15); dr=ImageDraw.Draw(im)
L=txt.split('|'); sz=150
while max(dr.textlength(l,font=ImageFont.truetype(S+'scripts/Fredoka-700.ttf',sz)) for l in L)>1180: sz-=6
fo=ImageFont.truetype(S+'scripts/Fredoka-700.ttf',sz); y=700-len(L)*int(sz*1.05)-12
for l in L: dr.text(((1280-dr.textlength(l,font=fo))/2,y),l,font=fo,fill=(255,214,0),stroke_width=16,stroke_fill=(40,30,60)); y+=int(sz*1.05)
im.save(out,quality=91)
