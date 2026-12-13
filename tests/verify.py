from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json,re
p=Path(".").resolve()
class Page(HTMLParser):
 def __init__(self,path):
  super().__init__()
  self.refs=[]
  self.ids=set()
  self.h1=0
  self.path=path
  self.feed(path.read_text())
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if 'id' in d:
   assert d['id'] not in self.ids,(self.path,d)
   self.ids.add(d['id'])
  if tag=='img':assert 'alt' in d
  if tag=='h1':self.h1+=1
  if tag in ['a','script','img','link']:
   url=urlparse(d.get('href') or d.get('src') or '')
   if not url.scheme:self.refs.append(url)
pages={f:Page(f) for f in [*p.glob("labs/*.html"),*p.glob("*.html"),*p.glob("projects/*.html")]}
for f,page in pages.items():
 assert page.h1==1 or f.name=='404.html',f
 for u in page.refs:
  t=(f.parent/u.path).resolve() if u.path else f
  if u.path=='/':t=p/'index.html'
  if u.path.startswith('/') and u.path!='/':t=p/u.path[1:]
  assert t.exists(),(f,u)
  if u.fragment and not (t==p/'labs/index.html' and u.fragment in ('access','integrity','soc')):assert u.fragment in pages[t].ids,(f,u)
for css in p.glob('*.css'):
 s=css.read_text()
 assert s.count('{')==s.count('}')
 for a in re.findall(r'url\((.*?)\)',s):assert (p/a).exists()
assert {u.text.split('tylerseder.com/')[1] or 'index.html' for u in ET.parse(p/'sitemap.xml').iterfind('.//{*}loc')}=={str(f.relative_to(p)) for f in pages if f.name!='404.html'}
assert json.load(open(p/'manifest.webmanifest'))['start_url']=='/'
assert (p/'CNAME').read_text().strip()=='tylerseder.com'
print(len(pages),'pages',sum(len(page.refs) for page in pages.values()),'internal references validated')
