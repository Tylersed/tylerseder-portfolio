"""Build original vector artwork for the portfolio. Uses only the standard library."""
from pathlib import Path
from math import sin, cos, pi, sqrt
from html import escape
root=Path(__file__).resolve().parents[1]
out=root/'assets'/'covers'
out.mkdir(exist_ok=True)
def svg(body,w=720,h=570):
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="none">{body}</svg>'
defs='''<defs>
<linearGradient id="bg" x2="1" y2="1"><stop stop-color="#30243e"/><stop offset="1" stop-color="#17131f"/></linearGradient>
<linearGradient id="ink" x2="1" y2="1"><stop stop-color="#e2c8ff"/><stop offset=".55" stop-color="#b790ff"/><stop offset="1" stop-color="#ffb49f"/></linearGradient>
<pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" stroke="#aa8ad7" stroke-opacity=".12"/></pattern>
</defs><path fill="url(#bg)" d="M0 0h720v570H0z"/><path fill="url(#grid)" d="M0 0h720v570H0z"/>'''
def dot(x,y,r=4):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb49f" stroke="none"/>'
def rect(x,y,w,h,r=12):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'
def path(d):return f'<path d="{d}"/>'
icons={
'security-lab':path('M360 108l130 48v100c0 83-59 145-130 181-71-36-130-98-130-181V156z')+path('M360 150l94 34v71c0 62-39 110-94 142-55-32-94-80-94-142v-71z')+path('M307 268l34 34 71-82')+dot(412,220),
'microsoft-365':rect(232,113,256,313,24)+path('M272 182h176M272 352h176')+'<circle cx="360" cy="239" r="36"/>'+path('M298 321c8-40 32-57 62-57s54 17 62 57')+dot(448,182),
'cyber-apocalypse-2026':path('M238 153h244l-25 127c-10 48-45 74-97 74s-87-26-97-74zM238 176h-45v37c0 54 29 86 78 94m211-131h45v37c0 54-29 86-78 94M360 354v51m-72 20h144l-14-20H302z')+path('M321 228l39-35 39 35-39 38z')+dot(360,193),
'booking-desk':rect(205,135,310,280,20)+path('M205 201h310M272 111v46m176-46v46')+''.join(rect(x,y,40,32,5) for y in (236,290,344) for x in (246,310,374,438))+dot(394,306),
'infrastructure':path('M360 205v74m-140 66v-43l140-55 140 55v43')+rect(303,111,114,94)+rect(164,345,112,86)+rect(304,345,112,86)+rect(444,345,112,86)+path('M360 279v66M325 143h70m-70 20h70m-210 211h68m72 0h70m70 0h70')+dot(360,279),
'peachtree-portal':rect(170,135,380,280,18)+path('M170 192h380M205 164h48')+''.join(rect(x,y,84,65,8) for y in (220,310) for x in (207,318,429))+dot(533,164)
}
for name,shape in icons.items():
 body=defs+'<g stroke="url(#ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+shape+'</g>'
 body+='<g stroke="#b790ff" stroke-opacity=".35"><path d="M54 72h612M54 498h612M72 54v462m576-462v462" stroke-dasharray="3 8"/></g>'
 (out/(name+'.svg')).write_text(svg(body))
# Static fallback for the animated torus knot.
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def norm(a):
 l=sqrt(sum(v*v for v in a));return [v/l for v in a]
def center(t):
 r=1.65+.55*cos(3*t)
 return [r*cos(2*t),r*sin(2*t),.55*sin(3*t)]
def point(t,v):
 c=center(t);a=center(t-.001);b=center(t+.001)
 tangent=norm([b[i]-a[i] for i in range(3)])
 n=norm(cross(tangent,[0,0,1]));q=norm(cross(tangent,n))
 return [c[i]+.27*(n[i]*cos(v)+q[i]*sin(v)) for i in range(3)]
def project(p):
 x,y,z=p; a=.55;b=.65
 x,z=x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)
 y,z=y*cos(b)-z*sin(b),y*sin(b)+z*cos(b)
 k=180/(1-z/10)
 return (360+x*k,280+y*k,z)
lines=[]
for j in range(20):
 pts=[project(point(2*pi*i/180,2*pi*j/20)) for i in range(181)]
 lines.append('<path d="M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y,z in pts)+'"/>')
(root/'assets'/'knot-fallback.svg').write_text(svg(defs+'<g stroke="url(#ink)" stroke-width="1.4" opacity=".8">' + ''.join(lines)+'</g>'))
