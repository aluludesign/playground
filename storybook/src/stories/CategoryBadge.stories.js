// 分類圓章：花費每一筆的分類（Lulu 11-24）
import { categoryBadgeHTML, CATEGORIES } from "../components/category-badge.js";

export default { title: "Components/分類圓章 Category badge" };

export const 全部 = {
  render: () => {
    const el = document.createElement("div");
    el.className = "tk-page";
    el.innerHTML = `<h1>分類圓章 Category badge</h1>
<p class="lead"><b>預設 sticker</b>（12-08 Lulu「不要圓章，直接放貼紙 icon」）：只放 Trippps 自己的 sticker 版 icon，沒有底，36×36。舊的 <code>look: "draw"</code>（Lulu 11-25，Figma 162682:45489）：塗鴉底是分類的 custom 色、不透明，中間 icon 12×12，塗鴉底跟地點標記同一個形狀。下面另列舊的 <code>look: "solid"</code>：實心圓是分類的 custom 色（跟分類佔比長條同一組），icon 填 text 100。icon 是 Trippps 自己的（12-08 Gemini 照 Figma 162443:14521 的風格畫）。icon 預設 16，可以用 <code>--cat-icon</code> 改成跟旁邊文字一樣大；圓＝icon 四邊各多 6。</p>
<section class="tk"><table><thead><tr><th>key</th><th>分類</th><th>draw（預設）</th><th>solid</th><th>顏色</th></tr></thead><tbody>
${Object.entries(CATEGORIES).map(([k, c]) => `<tr><td class="nm">${k}</td><td>${c.name}</td><td style="padding:10px 16px">${categoryBadgeHTML({ key: k })}</td><td style="padding:10px 16px">${categoryBadgeHTML({ key: k, look: "solid" })}</td><td>${c.color}</td></tr>`).join("")}
</tbody></table></section>
<section class="tk"><h2>用法</h2><pre><code>import { categoryBadgeHTML } from "./components/category-badge.js";
el.innerHTML = categoryBadgeHTML({ key: "food" });              // draw
el.innerHTML = categoryBadgeHTML({ key: "food", look: "solid" }); // 舊的實心圓</code></pre></section>`;
    return el;
  },
};
