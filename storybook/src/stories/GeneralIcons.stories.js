import { iconPage } from "../icon-page.js";

// 一般 icon：Figma「icon」區塊（node 162443:14521）的 18 組 component set（12-01 加了 peoploe、12-02 加了 pen 和 trash），12-08 再加 Gemini 補畫的 17 組，
// 每組 outlined／solid／duotone／sticker（peoploe_plus 的線條版在 Figma 叫 Style3）。
// 檔案由 Figma 匯出，只保留 component 本身（拿掉外層 section 的底色與虛線框）。
// 名稱照 Figma 原樣（含 peoploe、calender、triangel、start 等拼法）。
const raw = import.meta.glob("../icons/general/*.svg", { query: "?raw", import: "default", eager: true });
const file = (name, style) => `icon_${name}_${style}.svg`;

const ITEMS = [
  "peoploe_plus",
  "peoploe",
  "calender",
  "bulb",
  "start_heart",
  "heart",
  "flight",
  "circle_triangel_down",
  "triangel_down",
  "triangel_up",
  "cross",
  "plus",
  "subdirectory_arrow_right",
  "check_line",
  "money",
  "eye",
  "pen",
  "trash",
  // 12-08 Gemini 照 Figma 162443:14521 的風格補畫的 17 組（sticker 是塗色版，規則見頁首）
  "stopwatch",
  "train",
  "bus",
  "ship",
  "car",
  "ticket",
  "bed",
  "utensils",
  "camera",
  "bag",
  "location",
  "home",
  "history",
  "info",
  "ellipsis",
  "grip",
  "minus",
  "question", // 12-08 交通「其他」用的 ?（照 info 的圓框畫）
  "group", // 12-09 邀請好友／多人：Gemini 照 peoploe 的臉畫，後面那個戴鴨舌帽
];

// icon 的規則（12-08 Lulu 定的）
const RULES = `<section class="tk"><h2>icon 規則</h2>
<p class="note"><b>1. 風格：</b>新的 icon 照 Figma「icon」區塊（162443:14521）的風格畫，outlined、solid、duotone、sticker 四種都要有。</p>
<p class="note"><b>2. sticker 是塗色貼紙：</b>主體用一筆一筆的塗色填滿，參考 Figma 燈泡（161699:8188）和愛心（162156:14130）。深咖啡線條只留一兩條當亮點，也可以完全不放。</p>
<p class="note"><b>3. 塗色要看得出形狀：</b>邊緣工整，筆觸不超出輪廓。塗太潦草會認不出是什麼。</p>
<p class="note"><b>4. 筆刷粗細跟飛機貼紙一樣：</b>以 flight 的 sticker（161761:5886）為準。24×24 畫布上，筆刷約 1.8；2.6 以上太粗。</p>
<p class="note"><b>5. 載入時一定要有塗色動畫：</b>用到塗色貼紙的地方，都要一筆一筆塗出來（<code>scribble.css</code>：每筆 0.55 秒，下一筆晚 0.16 秒）。系統設定「減少動態效果」時不播動畫。</p>
<p class="note"><b>6. 配色：</b>交通卡的貼紙用貼紙原本的顏色。分類徽章的塗色改成分類色（<code class="var">--cat-color</code>）。</p>
<p class="note"><b>7. 按鈕裡的 icon：</b>線條用 <code>currentColor</code>，跟著按鈕文字的顏色走，不寫死顏色。</p>
<p class="note">這頁的圖是用 <code>&lt;img&gt;</code> 放的，所以這裡看不到塗色動畫。動畫請看 App 的交通卡和分類徽章。</p>
</section>`;

const render = () =>
  iconPage({
    title: "一般 icon",
    lead: `Trippps 的 ${ITEMS.length} 組 icon（Figma「icon」區塊 18 組，加上 Gemini 照同一風格補畫的 17 組，和交通「其他」用的 question），每組有 outlined（線條）、solid（實心）、duotone（雙色）、sticker（貼紙）幾種樣式。點 icon 下方的按鈕可下載單一 SVG，或一次下載某個樣式、全部。<br>
設計網格是 24×24；sticker 版有些畫布比 24 大（貼紙邊），這裡照同一比例放大，線條粗細會一致。名稱照 Figma 原樣。`,
    unit: 24,
    sizes: [16, 24, 32, 48],
    defaultSize: 32,
    items: ITEMS.map((k) => ({ key: k, title: k, code: `icon/${k}` })),
    styles: [{ key: "outlined" }, { key: "Style3" }, { key: "solid" }, { key: "duotone" }, { key: "sticker" }],
    svg: (name, style) => raw[`../icons/general/${file(name, style)}`],
    file,
    zipName: "trippps_icons",
    rules: RULES,
  });

export default { title: "Icons/一般" };
export const 全部 = { render };
