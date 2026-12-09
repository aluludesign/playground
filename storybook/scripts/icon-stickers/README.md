# icon 貼紙產生器

Gemini 畫的 18 組 icon，solid、duotone、sticker 三種樣式都從這裡產生。outlined 是原稿，放在 `src/icons/general/`，產生器只讀、不改。

icon 的規則（塗色、筆刷粗細、動畫）寫在 Storybook「一般 icon」頁的頁首。

## 重新產生

在 `storybook/` 底下跑：

```sh
sh scripts/icon-stickers/build-all.sh
```

跑完 `git status` 應該沒有變化。有變化，就代表設定或資料改了。

## 檔案

| 檔案 | 做什麼 |
|---|---|
| `build-solid.py` | 用 fill 圖層墊底色，做出 solid |
| `build-duotone.py` | 從線條往外加粗，算出白邊和灰棕邊，做出 duotone（也會先寫一版舊式 sticker） |
| `build-sticker.py` | 塗色貼紙：主色用一筆一筆的筆觸塗滿，深咖啡線只留幾條。**一定要最後跑**，會蓋掉上一步的 sticker |
| `build-all.sh` | 照順序跑上面三個 |
| `layers/*.json` | Gemini 給的圖層：`line`、`fill`、`sticker`、`color` |
| `gemini-drafts/` | group icon 的 Gemini 原稿和調整紀錄，只留作參考 |

## layers 檔對照

| 檔案 | icon |
|---|---|
| `batch1.json` | bag、bed、camera、ellipsis、stopwatch、train、utensils |
| `batch2.json` | grip、history、home、info、location、minus |
| `transport.json` | bus、car、ship、ticket |
| `question.json` | question |
| `group.json` | group（已經是調整後的最終版） |

## 常改的設定（都在 `build-sticker.py` 開頭）

- `KEEP`：每個 icon 的貼紙留哪幾條深咖啡線（線條編號 = outlined 檔裡 path 的順序，從 0 開始）。
- `REGION`：主色塗在哪一塊。可以指定線條編號、`box:N`，或自訂外形清單（例：home 的屋頂和牆身分開塗）。
- `TRACE`：沿原本的線條補一筆主色，讓邊緣整齊（例：home 的屋頂斜邊）。
- `EXTRA_COLOR`：Gemini 漏塗的區塊（例：ship 的最上層）。
- `W_MAIN`、`GAP`：筆刷粗細和行距。

## 新增一個 icon

1. 請 Gemini 照同一份規格輸出四個圖層的 SVG（line、fill、sticker、color）。
2. line 圖層存成 `src/icons/general/icon_<名稱>_outlined.svg`。
3. 四個圖層轉成 JSON，加進 `layers/`（格式照現有檔案）。
4. 在 `build-sticker.py` 的 `KEEP` 加上這個 icon 要留的線。
5. 跑 `build-all.sh`，再把名稱加進 `src/stories/GeneralIcons.stories.js`。
6. 到 Storybook 對照其他 icon：duotone 檔裡的 `scale(...)` 應該在 0.88–0.92 之間。太小代表線條畫太滿，要整組縮小（線條範圍約 3.3–20.8）。

## group 的調整紀錄

`gemini-drafts/` 留著 group 從 Gemini 原稿到最終版的過程：

1. `group-v1.svg`、`group-v2.svg`：前兩版。帽子像一團圓包，帽簷穿過後臉的眼睛，沒採用。
2. `group-v3.svg`：第三版。照指定座標畫，採用。
3. 第三版之後的手動調整：
   - 後臉五官往右上移 0.8。
   - 整組縮成 0.82 倍，和其他 icon 同大。
   - `group-bigfront.py`：前臉改藍色並放大 1.12 倍，後臉往右上讓位（執行參數是 `1.12 1.0 -1.0`）。
   - 整組再縮 0.95 倍。
   - 後臉嘴巴改成 `M17.00 8.85Q18.00 9.55 19.00 8.70`。
4. 最終結果就是 `layers/group.json`。要再改 group，直接改這個檔就好，不用重跑上面的步驟。
