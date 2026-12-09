# 用法：python3 build-sticker.py icon資料夾 layers/*.json（要在 build-duotone.py 之後跑，見 README）
# 塗色貼紙（12-08 Lulu，照 Figma 161699:8188 燈泡、162156:14130 愛心）：
# 主體用麥克筆來回塗的粗筆觸疊色（每一筆是一條 path，pathLength=1，可以做「塗色動畫」），
# 深咖啡線只留幾條輔助的細節（KEEP），外輪廓交給白邊。白邊／灰棕邊照舊從全部線條往外加粗算。
import json, re, math, random, sys
D = sys.argv[1]
L = {}
for f in sys.argv[2:]: L.update(json.load(open(f)))
# 12-09 Lulu「sticker 床腳加回來」：bed 補回右床腳（線 2）；「右上那個也加回來」：stopwatch 補回右上的側鈕（線 3）
KEEP = {"question":[1,2],"stopwatch":[1,2,3,4],"group":[1,2,3,5,6,7,8],"train":[2,3,4,5],"bed":[0,1,2,3],"utensils":[0,1],"camera":[1],"bag":[1],"ellipsis":[],"grip":[],
        "location":[1],"history":[0,1,2],"home":[2],"info":[1,2],"minus":[],"bus":[3,4,5],"ship":[3],"car":[3,4],"ticket":[1]}
# 主色塗在哪一塊：有封閉主外形的用那條線（塗滿到外形），其餘用 Gemini 給的色塊
REGION = {"question":0,"stopwatch":0,"train":0,"camera":0,"bag":0,"location":0,"history":0,"info":0,"bus":0,"car":1,"ticket":0,"bed":"box:4",
          # 12-09 Lulu「屋頂三角形填色兩邊底角不夠明顯，沒有畫滿」：Gemini 的色塊沒包到屋簷，改用自訂外形＝屋頂三角形（到屋頂線外緣）＋牆身
          # 屋頂（水平筆觸，才塗得到兩個屋簷底角）和牆身分開塗：[(外形, 筆觸角度), ...]
          "home":[([(1.0,11.9),(11.96,2.3),(22.9,11.7)],0),([(5.0,10.2),(18.95,10.1),(18.95,20.2),(5.0,20.0)],-34)]}
# 只有線條的：沿著線本身用彩色粗筆塗（形狀就是那一筆）
# 額外補的深咖啡亮點線（原本的線條裡沒有）。12-08 Lulu「這個深色線條把三叉畫出來」：叉子左右兩根叉齒＋底部的弧，跟中間的柄連成三叉
EXTRA = {}
# Gemini 沒塗到的區塊：(線條編號, 顏色, 透明度)。12-08 Lulu「船的最上層怎沒塗色？」：煙囪那格補塗，跟船艙同色
EXTRA_COLOR = {"ship": [(2, "#7DD3FC", "0.54")]}
# 沿原本的線條補一筆主色（線條編號）：讓外形的邊整齊。12-09 Lulu「屋頂三角形底角沒畫滿」：屋頂兩條斜邊描一筆，三角形才出得來
TRACE = {"home": [0]}
# 主色之外再塗一塊別的顏色：[(外形, 筆觸角度, 顏色, 透明度), ...]；外形是點的清單或線條編號（封閉起來用）
# 12-09 Lulu「車子上面的淡粉紅太淡了，改成藍色的玻璃感覺」：車窗（線 0 的梯形）塗藍，亮點也換成淡藍
PAINT = {"car": [(0, -20, "#60A5FA", "0.62")]}
RECOLOR = {"car": {"#FEE2E2": "#E0F2FE"}}
# 沿線條描一圈彩色筆（線條編號, 顏色, 透明度）：塗色筆觸到不了邊的，靠這一圈把外形補成完整的形狀
# 12-09 Lulu「人臉的右下角沒有塗滿，看起來不像一個圓」：前面那張臉沿臉的外框描一圈藍
OUTLINE = {"group": [(0, "#93C5FD", "0.68")]}
LINECOLOR = {"utensils":3.6,"grip":3.4,"minus":3.6,"ellipsis":2.6}
LINE, WHITE, BEIGE = 2.0, 2.1, 1.0
W_MAIN, GAP = 1.8, 1.2   # 12-08 Lulu「畫筆太粗」：再細一號（原 2.6／1.7）          # 12-08 Lulu「太潦草」：筆變細、行距變密          # 筆觸粗細、相鄰兩筆的間距（比粗細小 → 互相疊，塗得滿）
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">'
num = lambda s: [float(x) for x in re.findall(r'-?\d*\.?\d+', s)]

def flatten(d):
    """M/L/H/V/Q/C/Z（絕對座標）→ 多邊形點"""
    toks = re.findall(r'[MLHVQCZmlhvqcz]|-?\d*\.?\d+', d); pts=[]; i=0; cmd=None; cur=(0,0)
    def n(): nonlocal i; v=float(toks[i]); i+=1; return v
    while i < len(toks):
        if re.match(r'[A-Za-z]', toks[i]): cmd=toks[i]; i+=1
        if cmd in 'Zz': continue
        if cmd=='M' or cmd=='L': cur=(n(),n()); pts.append(cur)
        elif cmd=='H': cur=(n(),cur[1]); pts.append(cur)
        elif cmd=='V': cur=(cur[0],n()); pts.append(cur)
        elif cmd=='Q':
            c=(n(),n()); e=(n(),n())
            for k in range(1,9):
                t=k/8; pts.append(((1-t)**2*cur[0]+2*(1-t)*t*c[0]+t*t*e[0],(1-t)**2*cur[1]+2*(1-t)*t*c[1]+t*t*e[1]))
            cur=e
        elif cmd=='C':
            c1=(n(),n()); c2=(n(),n()); e=(n(),n())
            for k in range(1,11):
                t=k/10; a=(1-t)**3; b=3*(1-t)**2*t; c=3*(1-t)*t*t; dd=t**3
                pts.append((a*cur[0]+b*c1[0]+c*c2[0]+dd*e[0], a*cur[1]+b*c1[1]+c*c2[1]+dd*e[1]))
            cur=e
        else: raise ValueError(cmd)
    return pts

def scribble(poly, ang, w, gap, rnd):
    ca, sa = math.cos(ang), math.sin(ang)
    rot = [(x*ca+y*sa, -x*sa+y*ca) for x,y in poly]     # 轉到筆觸方向：u 沿著筆、v 是換行方向
    vs=[p[1] for p in rot]; v0,v1=min(vs),max(vs)
    rows=[]; v=v0+w*0.45
    while v <= v1-w*0.45+1e-6:
        xs=[]
        for (u1,a),(u2,b) in zip(rot, rot[1:]+rot[:1]):
            if (a<=v<b) or (b<=v<a): xs.append(u1+(v-a)/(b-a)*(u2-u1))
        xs.sort(); best=None
        for k in range(0,len(xs)-1,2):
            if best is None or xs[k+1]-xs[k] > best[1]-best[0]: best=(xs[k],xs[k+1])
        if best:
            s=w*0.52; a,b=best[0]+s,best[1]-s   # 線端（圓頭）收在外形邊上，不超出
            if b-a < 0.15: m=(best[0]+best[1])/2; a,b=m-0.08,m+0.08
            rows.append((a,b,v))
        v+=gap
    if not rows:   # 太小（點、細條）：沿長邊點一筆
        us=[p[0] for p in rot]; m=(v0+v1)/2; rows=[((min(us)+max(us))/2-0.3,(min(us)+max(us))/2+0.3,m)]
    pts=[]
    for k,(a,b,v) in enumerate(rows):
        j=lambda: rnd.uniform(-0.07,0.07)
        seg=[(a+j(),v+j()),(b+j(),v+j())]
        pts += seg if k%2==0 else seg[::-1]
    P=[(u*ca-v*sa, u*sa+v*ca) for u,v in pts]
    if len(P)==2: return 'M%.2f %.2fL%.2f %.2f'%(P[0]+P[1])
    d='M%.2f %.2f'%P[0]
    for i in range(len(P)-1):
        p0=P[i-1] if i else P[0]; p1=P[i]; p2=P[i+1]; p3=P[i+2] if i+2<len(P) else P[-1]
        c1=(p1[0]+(p2[0]-p0[0])/12, p1[1]+(p2[1]-p0[1])/12); c2=(p2[0]-(p3[0]-p1[0])/12, p2[1]-(p3[1]-p1[1])/12)   # 轉彎小一點，不往外鼓
        d+='C%.2f %.2f %.2f %.2f %.2f %.2f'%(c1+c2+p2)
    return d

for n, Ln in L.items():
    rnd = random.Random(n)
    src = open(f'{D}/icon_{n}_outlined.svg').read()
    paths = re.findall(r'<path\b[^>]*>', src)
    ds = [re.search(r' d="([^"]+)"', p).group(1) for p in paths]
    xs, ys = [], []
    for d in ds: v=num(d); xs+=v[0::2]; ys+=v[1::2]
    pad = LINE/2 + WHITE + BEIGE + 0.35
    x0,x1,y0,y1 = min(xs)-pad, max(xs)+pad, min(ys)-pad, max(ys)+pad
    s = min(1, 24/(x1-x0), 24/(y1-y0)); cx,cy=(x0+x1)/2,(y0+y1)/2
    tf = f'translate({12-cx*s:.3f} {12-cy*s:.3f}) scale({s:.4f})'
    edge = lambda c,w: ''.join(f'<path d="{d}" stroke="{c}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round" fill="{c}"/>' for d in ds)
    beige = '<g id="sticker-edge">' + edge('#E6DCD8', LINE+2*(WHITE+BEIGE)) + '</g>'
    white = '<g id="sticker-white">' + edge('#FAFAFA', LINE+2*WHITE) + '</g>'
    LIGHTS=('#FEF9C3','#DBEAFE','#E0E7FF','#FEF3C7','#E0F2FE','#FAE8FF','#F3E8FF','#ECFCCB','#FEE2E2','#CCFBF1','#CFFAFE','#DCFCE7','#FFEDD5')
    blobs=[(d,RECOLOR.get(n,{}).get(c.upper(),c),o) for d,c,o,*_ in Ln['color']]
    for i,c,o in EXTRA_COLOR.get(n,[]): blobs.insert(len([b for b in blobs if b[1].upper() not in LIGHTS]),(ds[i],c,o))   # 補 Gemini 漏塗的區塊（排在亮點前）
    jobs=[]   # (多邊形, 角度, 顏色, 透明度, 粗細, 間距)
    if n in REGION:
        r=REGION[n]
        if isinstance(r,list): poly=None
        elif isinstance(r,str):   # box:N = 用那條線的外框矩形（線本身沒有封閉，例如床的棉被）
            pp=flatten(ds[int(r[4:])]); bx=[p[0] for p in pp]; by=[p[1] for p in pp]
            poly=[(min(bx),min(by)),(max(bx),min(by)+0.4),(max(bx)-0.2,max(by)),(min(bx)+0.3,max(by)-0.3)]
        else: poly=flatten(ds[r])
        main=[b for b in blobs if b[1].upper() not in LIGHTS]
        c=main[0][1]
        o2=main[-1][2] if len(main)>1 else '0.5'
        for pl,a in (r if poly is None else [(poly,-34)]):
            jobs.append((pl,a,c,main[0][2],W_MAIN,GAP))
            jobs.append((pl,a+12,c,o2,W_MAIN*0.9,GAP*1.3))   # 第二層跟第一層差不多方向，補縫，不交叉
        for i in TRACE.get(n,[]): jobs.append(('LINE',ds[i],c,main[0][2],W_MAIN))
        for shape,a,c3,o3 in PAINT.get(n,[]):
            pl=flatten(ds[shape]) if isinstance(shape,int) else shape
            jobs.append((pl,a,c3,o3,W_MAIN,GAP)); jobs.append((pl,a+12,c3,'0.5',W_MAIN*0.9,GAP*1.3))
        for d,c2,o in blobs:
            if c2.upper() in LIGHTS: jobs.append((flatten(d),-20,c2,o,W_MAIN*0.75,GAP*1.2))
    elif n in LINECOLOR:
        main=[b for b in blobs if b[1].upper() not in LIGHTS]
        for i,d in enumerate(ds):
            jobs.append(('LINE',d,main[0][1],main[min(i,len(main)-1)][2],LINECOLOR[n]))
        for d,c2,o in blobs:
            if c2.upper() in LIGHTS: jobs.append((flatten(d),-20,c2,o,W_MAIN*0.6,GAP*1.2))
    else:
        for k,(d,c2,o) in enumerate(blobs):
            lt=c2.upper() in LIGHTS
            jobs.append((flatten(d),[-34,-22,-28,-18][k%4],c2,o,W_MAIN*(0.75 if lt else 1),GAP*(1.2 if lt else 1)))
    for i,c4,o4 in OUTLINE.get(n,[]): jobs.append(('LINE',ds[i],c4,o4,W_MAIN*1.2))
    strokes=[]
    for k,job in enumerate(jobs):
        if job[0]=='LINE':
            _,sd,c,o,w=job
        else:
            poly,a,c,o,w,g=job
            sd=scribble(poly, math.radians(a+rnd.uniform(-3,3)), w, g, rnd)
        strokes.append(f'<path d="{sd}" stroke="{c}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}" pathLength="1" style="--i:{k}"/>')
    col = '<g id="color" class="ds-scribble">' + ''.join(strokes) + '</g>'
    keep = '<g id="line">' + ''.join(paths[i] for i in KEEP[n]) + ''.join(f'<path d="{d}" stroke="#652D15" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />' for d in EXTRA.get(n, [])) + '</g>'
    open(f'{D}/icon_{n}_sticker.svg','w').write(f'{HEAD}<g transform="{tf}">{beige}{white}{col}{keep}</g></svg>\n')
    print(n, len(strokes), 'keep', KEEP[n])
