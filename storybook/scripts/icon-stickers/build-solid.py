# 用法：python3 build-solid.py layers/xxx.json icon資料夾 —— line 圖層讀既有的 icon_<n>_outlined.svg，組出 solid／duotone／sticker
import json, re, sys
layers = json.load(open(sys.argv[1])); D = sys.argv[2]
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">'
for n, L in layers.items():
    line = re.sub(r'^<svg[^>]*>|</svg>\s*$', '', open(f'{D}/icon_{n}_outlined.svg').read().strip())
    line = f'<g id="line">{line}</g>'
    fill = '<g id="fill">' + ''.join(f'<path d="{d}" fill="#E6DCD8"/>' for d in L['fill']) + '</g>'
    stk = '<g id="sticker">' + ''.join(f'<path d="{d}" fill="#FAFAFA" stroke="#E6DCD8" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>' for d in L['sticker']) + '</g>'
    col = '<g id="color">' + ''.join(f'<path d="{d}" fill="{c}" opacity="{o}"/>' for d, c, o, *_ in L["color"]) + '</g>'
    for v, body in (('solid', fill + line), ('duotone', stk + line), ('sticker', stk + col + line)):
        open(f'{D}/icon_{n}_{v}.svg', 'w').write(HEAD + body + '</svg>\n')
    print(n, 'ok')
