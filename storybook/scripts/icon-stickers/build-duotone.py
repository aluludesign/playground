# duotone／sticker 重做（12-08 Lulu：白邊要比深咖啡線粗一點、外圈淡灰棕約 1）
# 白邊和灰棕邊直接從 line 圖層的線條往外加粗算出來，粗細處處一樣。用法：python3 build-duotone.py layers/xxx.json … icon資料夾
import json, re, sys
D = sys.argv[-1]
LINE, WHITE, BEIGE = 2.0, 2.1, 1.0          # 深咖啡線（縮放前）、白邊、灰棕邊（縮放前的單位）
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">'
num = lambda s: [float(x) for x in re.findall(r'-?\d*\.?\d+', s)]
for f in sys.argv[1:-1]:
    for n, L in json.load(open(f)).items():
        src = open(f'{D}/icon_{n}_outlined.svg').read()
        paths = re.findall(r'<path\b[^>]*>', src)
        ds = [re.search(r' d="([^"]+)"', p).group(1) for p in paths]
        # 外框範圍（取控制點，夠用）
        xs, ys = [], []
        for d in ds:
            v = num(d); xs += v[0::2]; ys += v[1::2]
        pad = LINE / 2 + WHITE + BEIGE + 0.35
        x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
        s = min(1, 24 / (x1 - x0), 24 / (y1 - y0))
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        tf = f'translate({12 - cx * s:.3f} {12 - cy * s:.3f}) scale({s:.4f})'
        def closed(d):
            v = num(d); return ((v[0] - v[-2]) ** 2 + (v[1] - v[-1]) ** 2) ** 0.5 < 1.6 or d.rstrip().endswith(('Z', 'z'))
        def edge(color, w):
            return ''.join(f'<path d="{d}" stroke="{color}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round" fill="{color}"/>' for d in ds)
        beige = '<g id="sticker-edge">' + edge('#E6DCD8', LINE + 2 * (WHITE + BEIGE)) + '</g>'
        white = '<g id="sticker-white">' + edge('#FAFAFA', LINE + 2 * WHITE) + '</g>'
        line = '<g id="line">' + ''.join(paths) + '</g>'
        col = '<g id="color">' + ''.join(f'<path d="{d}" fill="{c}" opacity="{o}"/>' for d, c, o, *_ in L['color']) + '</g>'
        for v, body in (('duotone', beige + white + line), ('sticker', beige + white + col + line)):
            open(f'{D}/icon_{n}_{v}.svg', 'w').write(f'{HEAD}<g transform="{tf}">{body}</g></svg>\n')
        print(n, f'scale {s:.3f}')
