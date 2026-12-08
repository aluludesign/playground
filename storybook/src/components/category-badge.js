import "./category-badge.css";
import "../scribble.css";
import train from "../icons/general/icon_train_sticker.svg?raw";
import bed from "../icons/general/icon_bed_sticker.svg?raw";
import utensils from "../icons/general/icon_utensils_sticker.svg?raw";
import camera from "../icons/general/icon_camera_sticker.svg?raw";
import bag from "../icons/general/icon_bag_sticker.svg?raw";
import ellipsis from "../icons/general/icon_ellipsis_sticker.svg?raw";
import { progressColor } from "./progress-bar.js";
import { BADGE_BG } from "./location-pin-shapes.js";

// Trippps 自己的 icon（12-08 Gemini 照 Figma 162443:14521 的風格重畫，取代 Font Awesome；Lulu：要有手繪抖動，工整版不收）
// 塗色換成分類的顏色（12-08 Lulu：icon 的填色照分類佔比長條的顏色）：主色 → --cat-color，淺色反光 → 白（疊在分類色上就是淺一階）
// 12-08 貼紙改成塗色（一筆一筆的 stroke，見 scribble.css）：改的是筆觸的 stroke。筆上已經有 style="--i:n"（第幾筆），顏色接在同一個 style 裡
const LIGHT = /^#(FEF9C3|DBEAFE|E0E7FF|FEF3C7|E0F2FE|FAE8FF|F3E8FF|ECFCCB|FEE2E2|CCFBF1|CFFAFE|DCFCE7|FFEDD5)$/i;
const recolor = (svg) => svg.replace(/<g id="color"[^>]*>[\s\S]*?<\/g>/, (g) => g.replace(/<path\b[^>]*>/g, (t) => {
  const m = t.match(/stroke="(#[0-9a-f]{6})"/i);
  if (!m) return t;
  if (LIGHT.test(m[1])) return t.replace(m[0], 'stroke="#FFFFFF"');
  return t.replace(m[0], "").replace(/style="([^"]*)"/, 'style="$1;stroke:var(--cat-color)"');
}));
const tint = (svg, cls) => recolor(svg).replace("<svg", `<svg class="${cls}" aria-hidden="true"`);

/* 花費的六個分類：icon 和顏色（顏色跟分類佔比長條同一組 custom） */
export const CATEGORIES = {
  transport: { name: "交通", icon: train, color: "custom 8" },
  stay: { name: "住宿", icon: bed, color: "custom 11" },
  food: { name: "餐飲", icon: utensils, color: "custom 1" },
  sight: { name: "景點", icon: camera, color: "custom 4" },
  shop: { name: "購物", icon: bag, color: "custom 14" },
  other: { name: "其他", icon: ellipsis, color: "disable" },
};

/** 一顆分類圓章。key：transport／stay／food／sight／shop／other
 *  look：「sticker」（預設，12-08 Lulu「不要圓章，直接放貼紙 icon」）—— 只有 sticker 版 icon、沒有底，36×36（Lulu「貼紙可以大一點」）
 *        「draw」（Lulu 11-25，Figma 162682:45489 pin/draw Property 1=icon 的樣子）—— 28 的塗鴉底（分類色、不透明）＋ 中間 icon 12×12（填 text 100、Elevation/text/xs）
 *        「solid」—— 舊的實心圓（分類色）＋ icon 填 text 100，大小跟著 --cat-icon */
export function categoryBadgeHTML({ key = "other", label, look = "sticker" } = {}) {
  const c = CATEGORIES[key] || CATEGORIES.other;
  const name = label || c.name;
  const style = `--cat-color:${progressColor(c.color)}`;
  if (look === "sticker") return `<span class="ds-cat-badge ds-cat-badge--sticker" style="${style}" role="img" aria-label="${name}" title="${name}">${tint(c.icon, "ds-cat-badge__icon")}</span>`;
  if (look === "solid") return `<span class="ds-cat-badge" style="${style}" role="img" aria-label="${name}" title="${name}">${tint(c.icon, "ds-cat-badge__icon")}</span>`;
  return `<span class="ds-cat-badge ds-cat-badge--draw" style="${style}" role="img" aria-label="${name}" title="${name}"><svg class="ds-cat-badge__bg" viewBox="0 0 25.15 24.95" preserveAspectRatio="none" aria-hidden="true"><path d="${BADGE_BG}"/></svg>${tint(c.icon, "ds-cat-badge__icon")}</span>`;
}
