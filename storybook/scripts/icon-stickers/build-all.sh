#!/bin/sh
# 從 layers/*.json 重新產生 Gemini 畫的 18 組 icon 的 solid／duotone／sticker。
# outlined 是手上的原稿，不會被改。用法（在 storybook/ 底下）：sh scripts/icon-stickers/build-all.sh
set -e
cd "$(dirname "$0")"
D=../../src/icons/general
for f in layers/*.json; do python3 build-solid.py "$f" "$D" >/dev/null; done
# 只有線條的 icon：solid 就是 outlined（沒有可以塗的底）
for n in ellipsis grip minus; do cp "$D/icon_${n}_outlined.svg" "$D/icon_${n}_solid.svg"; done
python3 build-duotone.py layers/*.json "$D" >/dev/null
python3 build-sticker.py "$D" layers/*.json
