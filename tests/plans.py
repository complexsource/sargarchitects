"""Canopy House concept sheets. Metres use the same X/Z convention as house.ts."""
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from pathlib import Path
import json
sheets=[]
from subprocess import run
from PIL import Image
from pypdf import PdfReader

for key,file in [('serif','georgia'),('body','arial'),('bold','arialbd')]:
    pdfmetrics.registerFont(TTFont(key,'C:/Windows/Fonts/'+file+'.ttf'))
dest=Path('public/canopy-house-plans.pdf')
c=canvas.Canvas(str(dest),pagesize=(1200,850))
c.setTitle('Canopy House | Three-bedroom courtyard villa and roof garden')
c.setAuthor('Sarg Architect | Design study')
ink='#222e2b'; paper='#faf9f5';muted='#59655f';sand='#e8dbca';fog='#e8ebe6';oak='#cba883';light='#fffefa';blue='#bddbd9';moss='#9ead87';copper='#945736'
def txt(x,y,s,n=12,font='body',color=ink,center=False):
    c.setFillColor(HexColor(color));c.setFont(font,n)
    (c.drawCentredString if center else c.drawString)(x,y,s)
def pen(color=ink,width=.8,fill=paper):
    c.setStrokeColor(HexColor(color));c.setLineWidth(width);c.setFillColor(HexColor(fill))
def P(x,z):return 87+(x+9)*36,668-(z-top)*36
def box(x,z,w,h,f=light,line=muted,sw=.69):
    pen(line,sw,f);c.rect(*P(x,z+h),w*36,h*36,stroke=int(sw>0),fill=1)
def line(x,z,X,Z,width=3.6,color=ink):
    pen(color,width);c.line(*P(x,z),*P(X,Z))
def dot(x,z,r,f=light,stroke=muted):
    pen(stroke,.76,f);c.circle(*P(x,z),r*36,fill=1)
def tag(x,z,n):
    dot(x,z,.32,ink,ink);a,b=P(x,z);txt(a,b-3.56,'%02d'%n,10,'bold',light,True)
def tree(x,z,r=.45):
    dot(x,z,r,'#d4dfc7','#859571')
    for dx,dz in [(-.29,-.1),(.26,-.29),(.1,.23)]:dot(x+r*dx,z+r*dz,.49*r,moss,'#718560')
def door(x,z,a=0,d=1.05):
    c.saveState();c.translate(*P(x,z));c.rotate(a);pen(muted,.85)
    c.line(0,0,0,d*36);c.arc(-d*36,-d*36,d*36,d*36,0,90);c.restoreState()
def window(x,z,X,Z):
    line(x,z,X,Z,4.1,light);line(x,z,X,Z,1.65,'#46838a')
def dim(x,z,X,Z,t):
    line(x,z,X,Z,.67,muted)
    for xx,zz in [(x,z),(X,Z)]:line(xx-.1,zz+.1,xx+.1,zz-.1,1,muted)
    a,b=P((x+X)/2,(z+Z)/2);c.saveState();c.translate(a,b)
    if x==X:c.rotate(90)
    txt(0,5,t,10,'bold',muted,True);c.restoreState()
def bed(x,z,w,d):
    box(x,z,w,d,light);box(x+.04,z+.04,w*.65,d-.08,sand)
    box(x+.21,z+.04,.31,d-.08,moss)
    for zz in [z+.1,z+d/2+.03]:box(x+w-.56,zz,.43,d/2-.13)
def stairs():
    box(-7.25,-3.87,2.47,5.5,fog)
    for i in range(1,22):line(-7.25,-3.87+i*.25,-4.78,-3.87+i*.25,.62,muted)
    line(-6,1.26,-6,-3.49,1.44);line(-6,-3.49,-5.82,-3.05,1.44);line(-6,-3.49,-6.18,-3.05,1.44)
def dining(x,z,w=3.24):
    box(x-w/2,z-.51,w,1.02,oak)
    for i in [-1,0,1]:
        for j in [-1,1]:
            dot(x+i*w*.33,z+j*.84,.266,sand);dot(x+i*w*.33,z+j*.29,.14)
def route(points):
    c.setDash(4,3)
    for a,b in zip(points,points[1:]):line(*a,*b,1.61,copper)
    c.setDash()
    for x,z in [points[0],points[-1]]:dot(x,z,.074,copper,copper)
def begin(i,title,sub,schedule,note,review):
    global top
    sheets.append(dict(title=title,intro=sub,schedule=schedule,note=note,review=review))
    top=-8 if i!=3 else -20
    pen(paper,0,paper);c.rect(0,0,1200,850,fill=1)
    txt(57,806,'S A R G    /    A R C H I T E C T',12,'bold')
    txt(788,806,'CANOPY HOUSE     /     RESIDENTIAL CONCEPT',11,'bold',muted)
    txt(1098,806,'A 0'+str(i),12,'bold',copper)
    pen('#b7bdb1');c.line(58,786,1140,786)
    txt(57,728,title,38,'serif')
    txt(59,703,sub,13,'body',muted)
    txt(797,682,'ROOMS & ZONES',12,'bold',copper);txt(1046,682,'NOMINAL  /  m',11,'bold',muted)
    y=654
    for j,(label,m) in enumerate(schedule):
        pen('#d3d4c9');c.line(797,y+16,1140,y+16)
        txt(798,y-5,'%02d'%(j+1),11,'bold',muted);txt(832,y-5,label,13,'bold');txt(1046,y-5,m,12);y-=31
    for h,s in [('Design intent',note),('Before construction',review)]:
        y-=19;txt(797,y,h,19,'serif');y-=23
        for row in simpleSplit(s,'body',12.7,342):
            txt(797,y,row,12.7,'body',muted);y-=17.2
        y-=7
    assert y>53,y
    pen('#b7bdb1');c.line(57,73,1140,73)
    txt(57,46,'DESIGN STUDY   /   NOT FOR CONSTRUCTION',11,'bold',copper)
    txt(428,46,'Approximate planning dimensions. Verify clearances, structure and local approvals on site.',11,'body',muted)
    txt(1080,46,'%02d   /   03'%i,11,'bold')
    dim(-9,top-.41,9,top-.41,'18.00 m')
    if i!=3:
        box(-9,-8,18,14,'#f4efe5',ink,4.6);dim(-9.63,-8,-9.63,6,'14.00 m')
    for j in range(5):box(-9+j,7.97 if i!=3 else -4.03,1,.087,ink if j%2==0 else paper,ink,.46)
    for j in [0,2,5]:txt(87+j*36,82,str(j)+' m',9,'bold',muted,True)
    pen(copper,1.6);c.setDash(4,3);c.line(360,99,389,99);c.setDash()
    txt(399,95,'Circulation',10,'body',muted)
    pen('#46838a',1.7);c.line(493,99,523,99);txt(531,95,'Glazing',10,'body',muted)
    txt(637,95,'Entry side below',10,'bold',muted)
begin(1,'Ground floor','A screened entry opens into the living room. A rear utility door leads to the covered pavilion.',
[('Entry hall','3.5 × 3.8'),('Powder room','2.4 × 3.9'),('Living area','8.6 × 6.0'),('Dining area','6.4 × 4.4'),('Kitchen','6.5 × 3.3'),('Utility & pantry','3.0 × 3.2'),('Library','7.6 × 4.0'),('Stair flight','2.5 × 5.5'),('Shaded rear pavilion','18 × 10')],
'The stair and powder room sit behind a solid entrance wall. A side window lights the library. The island faces the dining table. The utility room keeps laundry and storage out of the main view. Plan opening panels at the living room and rear library, with extract for enclosed service spaces.',
'Confirm plot boundaries, orientation, access, parking and development limits. Check the stair geometry, headroom, accessibility, escape routes and the rear support grid with the project architect and structural engineer.')
box(-9,-8,7.6,4,sand);box(-9,2.1,2.5,3.9,fog);box(6,-8,3,3.2,fog)
line(-9,-4,-4.75,-4);line(-1.38,-8,-1.38,-5.51);line(-9,2.1,-6.5,2.1);line(-6.5,2.1,-6.5,3.37);line(-6.5,4.42,-6.5,6);door(-6.5,3.37,-90)
line(6,-8,6,-4.8);line(7.05,-4.8,9,-4.8);door(6,-4.8)
window(-8.99,-7.86,-8.99,-5.53);window(.37,6,8.98,6);window(9,-7.9,9,5.85);window(-9,4.9,-9,5.78)
window(-4.98,6,-2.02,6);box(-8.45,4.93,1.5,.61);dot(-7.78,5.22,.2);dot(-7.91,2.77,.32)
box(-8.85,-7.91,.55,3.8,oak);box(-6.6,-6.82,1,2.36,oak);dot(-7.07,-5.61,.35)
box(-6.65,-7.8,4.92,.79,oak);box(-.56,-7.89,6.13,1.24,oak);box(.94,-6.41,4.17,1.05,light)
box(2.13,-6.15,.85,.45,fog);box(6.07,-7.65,1.67,1.14,light);window(7.83,-8,8.84,-8)
for x in (6.49,7.31):dot(x,-7.02,.32)
stairs();dining(3,-3.28)
box(.54,.14,6.1,4.83,sand)
for i in range(4):box(.9+1.28*i,3.32,1.24,1.19)
box(5.31,1.27,1.21,2.03);dot(3,2,1.07);dot(3.2,2,.2,moss);tree(7.8,4.51)
box(6.13,-.81,2.61,.45,ink)
route([(-3.5,7.17),(-3.5,2.71),(-1.14,.05),(-1.14,-3.38),(-3.53,-4.32)])
route([(-3.56,2.66),(-6,2.66),(-6,1.52)])
for i,p in enumerate([(-4.57,4.54),(-7.75,3.78),(4.69,1.2),(3,-3.28),(.19,-5.57),(7.37,-5.6),(-4.17,-5.8),(-6,-1.22)],1):tag(*p,i)
txt(108,687,'09    REAR PAVILION BEYOND',8,'bold',muted)
txt(*P(-3.5,7.64),'ENTRY',10,'bold',copper,True)
c.showPage()
begin(2,'Upper floor','Three bedrooms share a daylit gallery. A second door on the stair landing lets guests reach the garden independently.',
[('Stair landing','5.8 × 4.1'),('Family reading bay','3.8 × 4.4'),('Shared shower room','2.4 × 3.1'),('Guest bedroom','5.5 × 4.6'),('Twin bedroom','6.2 × 4.6'),('Screened balcony','11.6 × 1.4'),('Main bedroom zone','6.1 × 6.9'),('Dressing room','2.2 × 3.8'),('Ensuite bath','3.8 × 6.9'),('Gallery','2.5 deep')],
'The main suite has a private terrace opening. A separate landing door lets visitors pass the suite without entering it. Bedroom doors face the gallery. Sliding panels lead to divided balcony bays, with fins for shade and privacy. Check operable windows against actual wind and sun.',
'Verify the stair opening, balustrades, turning space and emergency access. Coordinate bathroom exhaust, daylight, plumbing stacks, slab openings and acoustic separation. Confirm live loads where the new upper floor spans the living room.')
box(-2.7,1.42,5.46,4.58,'#f2e5d5');box(2.76,1.42,6.24,4.58,'#f2e5d5')
box(-9,1.6,2.44,3.06,fog);box(5.16,-8,3.84,6.9,fog);box(-3.2,-4.8,2.27,3.7,sand)
box(-2.7,6,11.6,1.42,sand,ink,1.3)
window(-8.95,6,8.97,6);line(-1.01,5.89,.22,5.89,.9);line(6.66,5.89,7.99,5.89,.9);window(9,-7.92,9,5.9);window(-9,-7.83,-9,-5.32)
window(-6.15,-8,-4.56,-8);window(-1,-8,3,-8)
line(-3.2,-8,-3.2,-6.67);line(-3.2,-5.45,-3.2,-1.1)
line(-.93,-4.8,-.93,-1.1);line(-3.2,-1.1,9,-1.1)
line(5.16,-8,5.16,-6.72);line(5.16,-4.82,5.16,-1.1)
line(-9,1.6,-6.56,1.6);line(-9,4.66,-6.56,4.66)
line(-6.56,1.6,-6.56,2.64);line(-6.56,3.69,-6.56,4.66);door(-6.56,2.64,-90)
line(-2.7,1.42,-2.7,6);line(2.76,1.42,2.76,6);line(2.76,6,2.76,7.42,2)
for x,X in [(-2.7,-2.23),(-1.08,3.48),(4.52,9)]:line(x,1.42,X,1.42)
for x in [-2.23,3.48]:line(x,1.28,x+1.1,1.28,.9)
stairs();line(-6.14,-7.85,-4.62,-7.85,.7)
box(-8.77,1.75,2.02,.84,blue);dot(-8.31,3.28,.31);box(-8.27,3.93,1.58,.5);dot(-7.6,4.16,.18)
box(-6.34,4.6,3.21,1.05,oak);dot(-5.17,3.79,.43);tree(-3.36,2.37)
bed(.04,2.71,2.25,1.82);box(-2.63,1.8,.49,2.2,oak)
box(-2.5,5.01,1.61,.51,oak);dot(-1.7,4.6,.28)
for z in [2.05,4.01]:bed(6.05,z,2.25,1.12)
box(2.89,1.96,.48,2.89,oak);box(4.73,1.57,1.99,.54,oak)
for x in [4.04,5.65]:box(x-.7,5.23,1.39,.49,oak);dot(x,4.84,.24)
for x in [-2.05,2.04,3.42,8.21]:tree(x,6.7,.36)
box(-2.98,-2.05,1.86,.72,oak);dot(-2.11,-3.37,.46)
box(.21,-4.81,3.58,3.28);box(.3,-4.7,3.4,1.97,sand)
for x in [1.22,2.79]:box(x-.64,-2.42,1.31,.66)
for x in [-.4,4.4]:dot(x,-2.24,.28,oak)
box(5.32,-4.55,.82,2.88,oak)
for z in [-2.33,-3.71]:dot(5.71,z,.31)
pen(ink,.9,light);c.ellipse(*P(6.75,-2.02),*P(7.96,-4.39),stroke=1,fill=1)
box(7.05,-7.88,1.78,1.47,blue)
line(7,-7.98,7,-6.36)
line(5.21,-6.38,5.94,-6.38)
dot(6.11,-7.31,.32)
box(5.79,-7.84,.64,.23)
dot(7.94,-7.19,.16)
window(8.05,-6.38,8.95,-6.38)
route([(-5.4,-8.24),(-5.4,-5.99),(-3.88,-5.99),(-3.88,.27),(3.99,.27),(3.99,2.9)])
route([(-1.66,.27),(-1.66,2.61)])
route([(-3.88,-5.99),(1.26,-5.99),(1.26,-8.24)])
for i,p in enumerate([(-6.57,-5.26),(-4.31,3.31),(-7.52,3.29),(-.71,3.42),(5.06,3.55),(.12,6.78),(1.99,-3.56),(-1.5,-3.95),(7.22,-5.95),(.85,.28)],1):tag(*p,i)
c.showPage()
begin(3,'The garden terrace','A 180 m² roof deck is proposed over the rear pavilion. The 8 × 3.2 m pool leaves space for a garden and two outdoor rooms.',
[('Guest access','1.6 opening'),('Suite access','4.0 opening'),('Garden chairs','3.4 × 2.8'),('Planted border','1.0 × 8.7'),('Sun deck','3.5 × 4.2'),('Plunge pool','8.0 × 3.2'),('Pergola lounge','5.4 × 5.0'),('Screen & console','3.0 wide'),('Dining for six','3.6 × 3.1'),('Drinks counter','4.0 × 0.8')],
'Keep the route between the two entrances and pool clear. Screen the quieter garden seats with planting, orient the cinema inward and use dimmable task lights at the counter. Select climate-suited species and provide access to irrigation and drains.',
'Pool and planting remain conditional. Engineer the pavilion, foundations, pool shell, wet soil and pergola for applicable loads. Coordinate drainage, overflows, root barriers, waterproofing, pool equipment, safe access and edge protection. Replace the pool with a dry deck if required.')
box(-9,-18,18,10,'#efe3d1',ink,3)
for i in range(1,50):line(-9,-18+i*.2,9,-18+i*.2,.26,'#d7c5a9')
dim(-9.63,-18,-9.63,-8,'10.00 m')
box(-4,-17.18,8,3.2,blue,muted,1.6)
for k in range(1,10):line(-3.92,-17.2+k*.32,3.92,-17.2+k*.32,.45,'#d7ebea')
box(3.1,-13.55,5.37,4.98,'#f5ede2')
for i in range(20):line(3.1,-13.54+i*.26,8.47,-13.54+i*.26,.53,'#c4b296')
for x in [3.12,8.46]:
    for z in [-13.54,-8.58]:box(x-.1,z-.1,.2,.2,ink)
for x,z,w,d in [(-8.74,-17.56,.98,8.7),(-7.69,-17.72,3.16,1.1),(4.47,-17.63,3.97,.93),(7.79,-16.47,.86,2.34),(-4.1,-9.3,2.89,.85),(2.16,-9.1,.76,.79)]:
    box(x,z,w,d,moss);n=max(1,int(max(w,d)/.67))
    for i in range(n):tree(x+(i+.5)*w/n if w>d else x+w/2,z+d/2 if w>d else z+(i+.5)*d/n,.35)
for x in [-6.84,-5.13]:
    box(x-.62,-16.07,1.24,3.04);box(x-.55,-13.92,1.1,.73,moss)
for x in [-7.08,-5.12]:dot(x,-10.02,.52)
dot(-6.01,-10.64,.45,oak);tree(-7.02,-11.96,.59)
box(3.7,-9.08,4,.72,oak)
for z in [-12,-11,-10]:box(4.51,z-.47,1,.95,moss)
dot(6.33,-11,.69);box(7.91,-12.57,.47,3.11,oak);line(8.35,-12.56,8.35,-9.48,3)
dining(6.17,-15.08,2.62)
line(-9,-8,9,-8);window(-6.16,-8,-4.56,-8);window(-1,-8,3,-8)
route([(-5.36,-7.24),(-5.36,-8.84),(-4.34,-9.7),(-4.34,-12.64),(4.49,-12.64),(4.49,-15.1)])
route([(1,-7.24),(1,-12.64)])
for i,p in enumerate([(-5.35,-8.17),(1,-8.17),(-6,-10.65),(-8.23,-13.11),(-6,-14.51),(0,-15.52),(6.32,-11),(8.11,-11),(6.17,-15.14),(5.67,-8.71)],1):tag(*p,i)
txt(*P(-5.36,-6.69),'STAIR LANDING',9,'bold',muted,True)
txt(*P(1,-6.69),'PRIVATE SUITE',9,'bold',muted,True)
txt(87,160,'Planning basis',16,'serif')
txt(87,137,'No surveyed boundary or north reference is available. Dimensions are nominal and include furniture zones.',11)
txt(87,119,'Local planning rules, fire safety, structural feasibility and environmental performance have not been verified.',11)
c.showPage();c.save()
assert len(PdfReader(dest).pages)==3
Path("content/plans.json").write_text(json.dumps(sheets,indent=2,ensure_ascii=False),encoding="utf-8")
Path('reports').mkdir(exist_ok=True)
run(['pdftoppm','-png','-r','144',str(dest),'reports/plan'],check=True)
for i in range(1,4):
    im=Image.open(f'reports/plan-{i}.png')
    im.resize((900,638)).save(f'reports/plate{i}.png')
    im.crop((82,293,1538,1514)).save(f'public/plan-{i}.webp',quality=94)
