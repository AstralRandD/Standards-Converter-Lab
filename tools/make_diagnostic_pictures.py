from PIL import Image,ImageDraw,ImageFont
import math,random,base64,json
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'testcards'; random.seed(24)
W,H=768,576
# Deliberate, repeatable architectural illustration; fine brick, slate, railings and diagonals.
im=Image.new('L',(W,H),218); d=ImageDraw.Draw(im)
def poly(points,fill,outline=None):d.polygon(points,fill=fill,outline=outline)
# perspective projection along a terrace, diminishing toward the right
vp=(735,243)
def project(u,v):
 s=1/(1+u*.24);return (round(vp[0]+(30-vp[0])*s),round(vp[1]+(v-vp[1])*s))
def quad(u0,u1,v0,v1,c,outline=None):poly([project(u0,v0),project(u1,v0),project(u1,v1),project(u0,v1)],c,outline)
# pavement and road
poly([(0,466),(735,243),(768,274),(768,576),(0,576)],100)
poly([(0,439),(735,243),(750,252),(0,518)],166)
# house wall, slate roof, chimney and repeated details
for h in range(11,-1,-1):
 u=h*1.04; a=u+1.04
 quad(u,a,155,450,146-h*2)
 # mortar joints and alternating vertical joints
 for r,v in enumerate(range(160,450,5)):
  d.line([project(u,v),project(a,v)],fill=193,width=1)
  for k in range(9):
   t=u+(k+(r%2)*.5)/9*1.04
   if t<a:d.line([project(t,v),project(t,v+5)],fill=178)
 quad(u,a,92,155,73,44)
 for v in range(95,155,4):
  d.line([project(u,v),project(a,v)],fill=130)
  for k in range(10):
   t=u+(k+(v//4%2)*.5)/10*1.04
   if t<a:d.line([project(t,v),project(t,v+4)],fill=105)
 quad(u+.17,u+.31,52,102,119,60);quad(u+.13,u+.35,49,54,55)
 for off,v0,v1 in [(.13,183,245),(.58,183,245),(.12,284,355)]:
  quad(u+off,u+off+.27,v0-3,v1+4,220,63)
  quad(u+off+.025,u+off+.245,v0,v1,42)
  for v in [v0+int((v1-v0)*.42),v0+int((v1-v0)*.72)]:
   d.line([project(u+off+.025,v),project(u+off+.245,v)],fill=226,width=2)
  d.line([project(u+off+.135,v0),project(u+off+.135,v1)],fill=226,width=2)
 quad(u+.6,u+.87,284,445,44,220)
 for v in range(300,434,26):quad(u+.64,u+.83,v,v+18,75,28)
 for v in [448,451,455]:d.line([project(u+.56,v),project(u+.94,v)],fill=222,width=1)
 # railings along frontage: sloping horizontals, thin uprights
 for v in [418,423,435]:d.line([project(u,v+25),project(a,v+25)],fill=27,width=2)
 for k in range(17):
  t=u+k/17*1.04;d.line([project(t,434),project(t,467)],fill=26,width=1)
# street curb, paving seams and utility lines
for v in [475,480,490]:d.line([project(0,v),project(13,v)],fill=206,width=2)
for t in [i*.27 for i in range(48)]:d.line([project(t,475),project(t,500)],fill=96)
d.line([(0,30),(740,215)],fill=58,width=1);d.line([(0,41),(740,219)],fill=85,width=1)
# period scene deliberately an illustration, not a photograph.
font='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
news=Image.new('L',(W,H),224);n=ImageDraw.Draw(news)
def text(x,y,t,size,b=False):n.text((x,y),t,font=ImageFont.truetype(bold if b else font,size),fill=22)
n.rectangle((11,10,756,565),outline=35,width=2);text(27,15,'THE ASTRAL GAZETTE',44,True)
n.line((25,73,742,73),fill=24,width=3);text(27,78,'SATURDAY, 29 NOVEMBER 1952',14,True);text(614,78,'THREEPENCE',14,True)
n.line((25,100,742,100),fill=35,width=1);text(27,105,'TELEVISION FOR EVERY HOME',33,True);text(27,148,'New transmitting stations planned',23,True)
phrases=['The engineers reported good progress','with the new television installation.','Reception was tested throughout the','district. Further trials will be held','during the coming winter months.','A new programme is to be broadcast','from the studio on Saturday evening.','The picture showed remarkable detail.']
for col in range(4):
 x=27+col*181
 if col:n.line((x-7,186,x-7,547),fill=75,width=1)
 text(x,181,['NEWS FROM THE CITY','WIRELESS NOTES','THE NEW RECEIVER','THE WEEK AHEAD'][col],12,True)
 y=207
 for k in range(31):
  size=[8,9,10,11][(k//8+col)%4];s=phrases[(k+col*2)%len(phrases)];f=ImageFont.truetype(font,size)
  while n.textlength(s,font=f)>164:s=s[:-1]
  n.text((x,y),s,font=f,fill=30);y+=size+2
  if y>540:break
 for yy in range(y+3,550,3):n.line((x,yy,x+164,yy),fill=50,width=1)
for name,img in [('street',im),('newspaper',news)]:img.save(p/(name+'.png'))
(p/'diagnostic_pictures.js').write_text('Object.assign(globalThis.AstralPeriodScenes, '+json.dumps({name:base64.b64encode(img.tobytes()).decode() for name,img in [('street',im),('newspaper',news)]})+');\n')
