import json, re, math, sys
L=json.load(open(sys.argv[4] if len(sys.argv)>4 else 'group-before-bigfront.json')); g=L['group']
S=float(sys.argv[1]) if len(sys.argv)>1 else 1.12; AX,AY=9.33,10.58
def toks(d): return re.findall(r'[A-Za-z]|-?\d*\.?\d+',d)
def fmt(ts):
    s=''
    for t in ts: s+= t if isinstance(t,str) and t.isalpha() else ((' ' if s and not s[-1].isalpha() else '')+f'{t:.2f}')
    return s
def mapd(d,fn):
    out=[];i=0;buf=None
    for t in toks(d):
        if t.isalpha(): out.append(t); i=0; continue
        if i%2==0: buf=float(t)
        else: x,y=fn(buf,float(t)); out+= [x,y]
        i+=1
    return fmt(out)
sc=lambda x,y:(AX+(x-AX)*S, AY+(y-AY)*S)
def flatten(d):
    t=toks(d); pts=[]; i=0; cmd=None; cur=(0,0)
    def n():
        nonlocal i; v=float(t[i]); i+=1; return v
    while i<len(t):
        if t[i].isalpha(): cmd=t[i]; i+=1
        if cmd in 'Zz': continue
        if cmd in 'ML': cur=(n(),n()); pts.append(cur)
        elif cmd=='Q':
            c=(n(),n()); e=(n(),n())
            for k in range(1,13): u=k/12; pts.append(((1-u)**2*cur[0]+2*(1-u)*u*c[0]+u*u*e[0],(1-u)**2*cur[1]+2*(1-u)*u*c[1]+u*u*e[1]))
            cur=e
        elif cmd=='C':
            c1=(n(),n()); c2=(n(),n()); e=(n(),n())
            for k in range(1,13):
                u=k/12; a=(1-u)**3; b=3*(1-u)**2*u; c=3*(1-u)*u*u; dd=u**3
                pts.append((a*cur[0]+b*c1[0]+c*c2[0]+dd*e[0], a*cur[1]+b*c1[1]+c*c2[1]+dd*e[1]))
            cur=e
    return pts
def inside(p,poly):
    x,y=p; c=False
    for (x1,y1),(x2,y2) in zip(poly,poly[1:]+poly[:1]):
        if (y1>y)!=(y2>y) and x < x1+(y-y1)*(x2-x1)/(y2-y1): c=not c
    return c
BX,BY=float(sys.argv[2]),float(sys.argv[3])
mv=lambda x,y:(x+BX,y+BY)
for i in (4,5,6,7,8): g['line'][i][0]=mapd(g['line'][i][0],mv)
for i in (0,1): g['color'][i][0]=mapd(g['color'][i][0],mv)
g['fill'][0]=mapd(g['fill'][0],mv)
g['line'][7][0]=mapd(g['line'][7][0],lambda x,y:(x+0.5,y-0.35))   # 後臉嘴巴再往右上一點，不碰前臉
# 1 前臉放大＋換藍
g['line'][0][0]=mapd(g['line'][0][0],sc)
for i in (1,2,3): g['line'][i][0]=mapd(g['line'][i][0],sc)
g['color'][2]=[mapd(g['color'][2][0],sc),'#93C5FD','0.68','']
g['color'][3]=[mapd(g['color'][3][0],sc),'#DBEAFE','0.86','']
g['fill'][1]=mapd(g['fill'][1],sc)
front=flatten(g['line'][0][0]); fc=(sum(p[0] for p in front)/len(front), sum(p[1] for p in front)/len(front))
def push(p,margin):
    # 沿前臉中心往外推，直到離開前臉外框再多 margin
    x,y=p; dx,dy=x-fc[0],y-fc[1]; r=math.hypot(dx,dy) or 1; ux,uy=dx/r,dy/r
    k=0
    while inside((x,y),front): x+=ux*0.05; y+=uy*0.05; k+=1
    return (x+ux*margin, y+uy*margin)
def dist_out(p):
    return min(math.hypot(p[0]-q[0],p[1]-q[1]) for q in front)*(1 if not inside(p,front) else -1)
# 2 後臉塗色、solid 底色：被新前臉蓋到的點推到外框外
for idx in (0,):
    pts=[push(p,0.0) if inside(p,front) else p for p in flatten(g['color'][idx][0])]
    g['color'][idx][0]='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+'Z'
pts=[push(p,0.0) if inside(p,front) else p for p in flatten(g['fill'][0])]
g['fill'][0]='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+'Z'
# 3 後臉外框線：只留前臉外框（含線寬）外面的那段
bl=[p for p in flatten(g['line'][4][0]) if dist_out(p) > 1.6]
g['line'][4][0]='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in bl)
# 4 後臉五官離前臉外框的距離
for i in (5,6,7,8):
    print(i, round(min(dist_out(p) for p in flatten(g['line'][i][0])),2))
xs=[p[0] for d,f in g['line'] for p in flatten(d)]; ys=[p[1] for d,f in g['line'] for p in flatten(d)]
print('bbox',round(min(xs),2),round(max(xs),2),round(min(ys),2),round(max(ys),2))
json.dump(L,open('layers.json','w'),ensure_ascii=False)
