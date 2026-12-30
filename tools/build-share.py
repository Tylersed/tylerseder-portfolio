"""Build the social card with Pillow and DejaVu fonts."""
from pathlib import Path
from math import sin,cos,pi,hypot
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
S=2
im=Image.new('RGB',(1200*S,630*S),'#15121d')
d=ImageDraw.Draw(im)
def text(x,y,value,size,bold,color):
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size*S)
 d.text((x*S,y*S),value,font=font,fill=color)
for x in range(660,1200,30):d.line((x*S,0,x*S,630*S),fill='#271d33',width=1)
for y in range(0,630,30):d.line((660*S,y*S,1200*S,y*S),fill='#271d33',width=1)
def project(t,v):
 r=1.65+.55*cos(3*t)
 x,y,z=r*cos(2*t),r*sin(2*t),.55*sin(3*t)
 x+=.24*cos(v)*cos(2*t);y+=.24*cos(v)*sin(2*t);z+=.24*sin(v)
 x,z=x*cos(.55)+z*sin(.55),-x*sin(.55)+z*cos(.55)
 y,z=y*cos(.65)-z*sin(.65),y*sin(.65)+z*cos(.65)
 k=105/(1-z/10)
 return ((925+x*k)*S,(315+y*k)*S)
for j in range(20):
 pts=[project(2*pi*i/180,2*pi*j/20) for i in range(181)]
 d.line(pts,fill=['#c8aaff','#a673ff','#ffb49f'][j%3],width=2)
text(64,76,'CYBERSECURITY & CLOUD',15,True,'#c8aaff')
text(58,192,'Tyler Seder.',72,True,'#f4efff')
text(64,310,'Technology Experience Architect',22,False,'#c1b7d0')
text(64,535,'tylerseder.com',18,False,'#c1b7d0')
im.resize((1200,630),Image.Resampling.LANCZOS).save(root/'assets/share.jpg',quality=92,optimize=True)
