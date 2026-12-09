import "./progress-bar.css";

/* Figma progress item 的兩邊毛邊(原樣的路徑) */
const LEFT = "M4 .0166V17S.6486 16.8285.5009 16.6694C.4441 16.423.3774 16.1666.2959 15.9224.2014 15.6393.1466 15.4389.0908 15.2182.0656 15.0183.0356 14.8316.0034 14.6619-.0782 12.5698 1.3251 10.7825 1.2452 8.5832 1.2345 8.2879 1.2081 7.8107 1.0182 7.2707L.9865 7.1835 1.0187 7.1764.9821 7.1704C.8589 6.8253.7483 6.497.6359 6.1532.5997 6.0424.5677 5.9406.5417 5.8529.516 5.7662.5012 5.706.5012 5.706.4665 5.5504.4277 5.4262.406 5.3597.396 5.329.3926 5.3027.3918 5.2561.3745 4.2465.683 3.3396.8683 2.3532.933 2.0091.956 1.6816.9474 1.3695.9432 1.2153.9312 1.0762.9176.9585.9347.8942.9537.8215.9704.7453.9883.6635 1.0109.5462 1.0299.4022L1.5069.4148 2.2554.4367C3.4798-.1996 2.6862.0606 4 .0166Z";
const RIGHT = "M82.9966 17V.0146C84.761.0841 87.213-.3689 87.7007 1.0913 87.7952 1.3742 87.85 1.5744 87.9058 1.7949 87.931 1.9947 87.961 2.1812 87.9932 2.3507 88.1137 5.4384 86.5887 8.5797 87.5906 11.6449 87.6006 11.6756 87.604 11.7018 87.6048 11.7484 87.6221 12.7571 87.3136 13.6633 87.1283 14.6488 87.0636 14.9926 87.0406 15.3199 87.0492 15.6317 87.0534 15.7858 87.0654 15.9248 87.079 16.0424 87.0619 16.1066 87.0429 16.1792 87.0262 16.2554 86.8809 16.9191 83.7562 16.9746 82.9966 17Z";
const SHADE = "M82.2405 9.6743V1.4592S83.0465.3246 84.1071.0719C85.7512.1463 87.2751-.1939 87.7046 1.0918 87.7991 1.3746 87.8539 1.5748 87.9096 1.7953 87.9349 1.995 87.9649 2.1815 87.997 2.351 88.1149 5.3696 86.415 7.9501 87.3645 10.851 87.4008 10.9618 87.4328 11.0634 87.4588 11.151 87.4844 11.2377 87.4993 11.2978 87.4993 11.2978 87.534 11.4533 87.5728 11.5773 87.5945 11.6438 87.6045 11.6744 87.6079 11.7006 87.6087 11.7472 87.626 12.7558 87.3175 13.6618 87.1321 14.6472 87.0675 14.9909 87.0445 15.3181 87.0531 15.6299 87.0573 15.7839 87.0692 15.9229 87.0828 16.0405 87.0658 16.1047 87.0468 16.1773 87.0301 16.2535 86.9004 16.8457 84.7931 17.0198 84.0005 16.9936 83.8024 15.6299 82.2405 12.1605 82.2405 9.6743Z";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** color：「primary」「secondary」「tertiary」「disable」或「custom 1」～「custom 14」（Figma 的 color） */
export function progressColor(color = "primary") {
  const m = /^custom[ -]?(\d+)$/.exec(color);
  if (m) return `var(--ds-sys-color-customs-custom-${m[1]})`;
  if (color === "disable") return "var(--ds-sys-color-disabled)";
  return `var(--ds-sys-color-${color})`;
}

/** 一段紙膠帶。value 是比例（跟其他段比），label 滑過時看得到 */
export function progressItemHTML({ value = 1, color = "primary", label = "" } = {}) {
  return `<span class="ds-progress__item" style="--progress-value:${+value || 0};--progress-color:${progressColor(color)}"${label ? ` title="${esc(label)}"` : ""}>` +
    `<svg class="ds-progress__edge ds-progress__edge--l" viewBox="0 0 4 17" preserveAspectRatio="none" aria-hidden="true"><path d="${LEFT}"/></svg>` +
    `<span class="ds-progress__body"></span>` +
    `<svg class="ds-progress__edge ds-progress__edge--r" viewBox="82.2405 0 5.7595 17" preserveAspectRatio="none" aria-hidden="true"><path d="${RIGHT}"/><path class="shade" d="${SHADE}"/></svg></span>`;
}

/**
 * 整條：items 依序排，寬度照 value 的比例分
 * pen：給一個唯一的 key，整條就像馬克筆由左往右畫出來（跟螢光筆同一套：插進畫面後呼叫 revealPens(root)，
 *      捲進畫面才畫；同一個 key 畫過就記住，畫面重畫時直接是畫好的樣子）。想再畫一次就換一個 key。
 * penDelay：晚幾秒才開始畫（同一區好幾條時一條接一條）
 */
export function progressBarHTML({ items = [], label = "", pen = "", penDelay = 0 } = {}) {
  const shown = items.filter((i) => +i.value > 0);
  const segs = shown.map(progressItemHTML).join("");
  // 畫出來的那條多包一層 __ink 給 clip-path 裁：外層不裁，revealPens 才量得到它捲進畫面多少（被裁掉的元素量起來是 0）
  return `<div class="ds-progress${pen ? " ds-progress--pen" : ""}" role="img"${label ? ` aria-label="${esc(label)}"` : ""}` +
    `${pen ? ` data-pen="${esc(pen)}"${penDelay ? ` data-pen-delay="${+penDelay}"` : ""}` : ""}>` +
    `${pen ? `<span class="ds-progress__ink">${segs}</span>` : segs}</div>`;
}
