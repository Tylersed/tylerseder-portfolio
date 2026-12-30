"""Create the portfolio social card. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

root = Path(__file__).resolve().parents[1]
scale = 2
im = Image.new("RGB", (1200*scale, 630*scale), "#f5f1e9")
d = ImageDraw.Draw(im)
def box(coords, fill):
    d.rectangle(tuple(int(v*scale) for v in coords), fill=fill)
def text(x,y,value,size,font,color):
    f=ImageFont.truetype(font, size*scale)
    d.text((x*scale,y*scale),value,font=f,fill=color,stroke_width=0)
serif="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
sans="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
box((650,0,1200,630),"#29251f")
for j in range(40,0,-1):
    rad=j/40
    points=[]
    for i in range(181):
        a=2*math.pi*i/180
        ripple=1+.075*math.sin(3*a+.5)+.042*math.cos(5*a-1.3)+.026*math.sin(7*a)
        u=rad*math.cos(a)*ripple
        v=rad*math.sin(a)*ripple
        h=142*(1-rad)**1.35*(1+.20*math.cos(a*2)*rad)
        points.append((int((925+185*u+54*v)*scale),int((340+74*v-h*.85+9*rad*math.sin(a*3))*scale)))
    d.line(points,fill="#c39465",width=2)
text(64,72,"ALPHARETTA, GEORGIA",15,sans,"#81502c")
text(58,186,"Tyler Seder.",76,serif,"#25251f")
text(64,315,"Cybersecurity · Cloud",23,sans,"#81502c")
text(64,350,"Technology Architecture",23,sans,"#81502c")
text(64,535,"tylerseder.com",18,sans,"#514d43")
im.resize((1200,630),Image.Resampling.LANCZOS).save(root/"assets/share.jpg",quality=92,optimize=True)
