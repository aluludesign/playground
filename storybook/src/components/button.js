import "./button.css";
import locationRaw from "../icons/general/icon_location_outlined.svg?raw";
import homeRaw from "../icons/general/icon_home_outlined.svg?raw";

// Figma 的 add（161119:8832），改成吃 currentColor，顏色跟著文字走
export const ADD = `<svg class="ds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z"/></svg>`;

// 重新定位（Figma map control 162672:41289 的 place）：12-08 換成 Trippps 自己的定位點（Gemini 照 Figma 162443:14521 的風格畫）
export const PLACE = locationRaw.replace(/stroke="#[0-9a-f]{3,8}"/gi, 'stroke="currentColor"').replace("<svg", '<svg class="ds-btn__icon" aria-hidden="true"');
// 回到原點（Figma map control 162672:41289 第三顆，Lulu 11-22 改成房子；12-08 從 Figma「home」161193:10356 換成 Trippps 自己的手繪房子，Gemini 照 Figma 162443:14521 的風格畫）
// 線色跟著按鈕的文字色（12-08 Lulu：這顆改成 Secondary／Icon Filled／sm，房子要是 on secondary 的白，不能再寫死 secondary）
export const HOME = homeRaw.replace(/stroke="#[0-9a-f]{3,8}"/gi, 'stroke="currentColor"').replace("<svg", '<svg class="ds-btn__icon" aria-hidden="true"');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * 產生 Button 的 HTML（對應 Figma「Button」的屬性）。
 * color:   "primary" | "secondary" | "tertiary" | "error" | "white"
 * variant: "filled" | "outlined" | "text" | "icon" | "icon-outlined" | "icon-plain"（只有 icon、沒有圓圈和底；12-08 Lulu）
 * size:    "lg" | "md" | "sm" | "xs"（lg 是 Figma 沒有、另外補的，12-10）
 * state:   只給文件頁固定顯示用（"hover" | "focus" | "pressed"）
 * icon / trailingIconSvg：換 icon 時傳 svg 字串（記得加 class="ds-btn__icon"）
 */
export function buttonHTML({
  label = "記一筆",
  color = "primary",
  variant = "filled",
  size = "md",
  leadingIcon = true,
  trailingIcon = false,
  icon = ADD,
  trailingIconSvg = ADD,
  disabled = false,
  state,
} = {}) {
  const cls = ["ds-btn"];
  if (color !== "primary") cls.push("ds-btn--" + color);
  if (variant !== "filled") cls.push("ds-btn--" + variant);
  if (size !== "md" && size !== "default") cls.push("ds-btn--" + size);
  if (state) cls.push("is-" + state);
  const iconOnly = variant === "icon" || variant === "icon-outlined" || variant === "icon-plain";
  const inner = iconOnly
    ? icon
    : `${leadingIcon ? icon : ""}<span class="ds-btn__label">${esc(label)}</span>${trailingIcon ? trailingIconSvg : ""}`;
  return `<button type="button" class="${cls.join(" ")}"${disabled ? " disabled" : ""}${iconOnly ? ` aria-label="${esc(label)}"` : ""}>${inner}</button>`;
}
