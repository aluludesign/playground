// App（tokyo-trip）用的元件入口：`npm run build:app` 把這支連同元件的 CSS 打包成
// tokyo-trip/ds/components.js ＋ components.css。App 只用這裡匯出的東西，不另外寫一份。
// 變數（tokens.css、elevation.css）在打包時從 :root 改掛到 .ds-app 底下，
// 只有套了 .ds-app 的新畫面吃 Storybook 的值，團主那邊的舊畫面不受影響。
import "./generated/tokens.css";
import "./elevation.css";
import "./icons.css";

export { wireWiggle } from "./wiggle.js";
export { avatarHTML } from "./components/avatar.js";
export { bottomNavHTML, wireBottomNav, DEFAULT_ITEMS as BOTTOM_NAV_ITEMS } from "./components/bottom-nav.js";
export { buttonHTML, ADD, PLACE, HOME } from "./components/button.js";
export { dividerWiggleHTML, dividerDotHTML, wireDivider } from "./components/divider.js";
export { infoHTML, wireInfo, infoIconButtonHTML } from "./components/info.js";
export { irisButtonHTML, wireIris } from "./components/iris-button.js";
export { pinBadgeHTML, pinLabelHTML, pinHTML, pinSetHTML, pinTimelineHTML } from "./components/location-pin.js";
export { markerButtonHTML } from "./components/marker-button.js";
export { menuHTML, wireMenu } from "./components/menu.js";
export { searchItemHTML } from "./components/search-list.js";
export { attractionCardHTML, wireAttractionCard } from "./components/attraction-card.js";
export { dateCardHTML, dateListHTML, wireDateList, centerDateList, WEATHER_ICONS } from "./components/date-list.js";
export { timelineHTML, scheduleDetailHTML, attractionPhotosHTML, wireTimeline } from "./components/timeline.js";
export { photoPreviewHTML, wirePhotoPreview, slidePhotoIn } from "./components/photo-preview.js";
export { wishCardHTML, wishBoardHTML, likesHTML, heartStickerHTML, wireWishCards, patchLikes } from "./components/wish-card.js";
export { searchFrameHTML, wireSearchFrame } from "./components/search-frame.js";
export { textAreaHTML, wireTextArea } from "./components/text-area.js";
export { bottomSheetHTML, wireBottomSheet } from "./components/bottom-sheet.js";
export { tripHeaderHTML, wireTripHeader } from "./components/trip-header.js";
export { scrimButtonHTML } from "./components/scrim-button.js";
export { segmentedHTML, segmentedSheetHTML, segmentedItemHTML, wireSegmented } from "./components/segmented.js";
export { textFieldHTML, wireTextField } from "./components/text-field.js";
export { progressBarHTML, progressItemHTML, progressColor } from "./components/progress-bar.js";
export { revealPens } from "./pen-reveal.js";
export { categoryBadgeHTML, CATEGORIES } from "./components/category-badge.js";
export { dialogHTML, sectionTitleHTML, dialogSectionHTML, wireDialog, openDialog, closeDialog } from "./components/dialog.js";
export { fieldHTML, wireField } from "./components/field.js";

// App 頂列的圖示按鈕（11-29 Lulu）：＋ 用 Figma icon/plus（162381:12813，outlined）；
// 筆用 Figma icon/pen（162889:15272，outlined；12-02 Gemini 照這套 icon 的風格畫的）；移動（握把）和縮小（−）是 12-08 Gemini 照同一套風格畫的
import plusRaw from "./icons/general/icon_plus_outlined.svg?raw";
import penRaw from "./icons/general/icon_pen_outlined.svg?raw";
import gripRaw from "./icons/general/icon_grip_outlined.svg?raw";
import minusRaw from "./icons/general/icon_minus_outlined.svg?raw";
import trashRaw from "./icons/general/icon_trash_outlined.svg?raw";
const btnIcon = (raw) => raw.replace("<svg ", '<svg class="ds-btn__icon" aria-hidden="true" ').replace(/(fill|stroke)="#[0-9A-Fa-f]{3,6}"/g, '$1="currentColor"');
export const ICON_PLUS = btnIcon(plusRaw);
export const ICON_PEN = btnIcon(penRaw);
export const ICON_MOVE = btnIcon(gripRaw);
export const ICON_MINUS = btnIcon(minusRaw);
// 垃圾桶（Figma icon/trash outlined）：花費列的刪除改成純 icon（12-08 Lulu「改跟刪除的地方全部換成純 icon」）
export const ICON_TRASH = btnIcon(trashRaw);

// 交通卡的種類圖示換成貼紙（12-08 Lulu「交通的 icon 換貼紙」）：照貼紙原本的顏色，不改色。
// 巴士、船、租車、通票是 12-08 Gemini 照 Figma 162443:14521 的風格補畫的（四種變體都有）
import flightStickerRaw from "./icons/general/icon_flight_sticker.svg?raw";
import trainStickerRaw from "./icons/general/icon_train_sticker.svg?raw";
import busStickerRaw from "./icons/general/icon_bus_sticker.svg?raw";
import shipStickerRaw from "./icons/general/icon_ship_sticker.svg?raw";
import carStickerRaw from "./icons/general/icon_car_sticker.svg?raw";
import ticketStickerRaw from "./icons/general/icon_ticket_sticker.svg?raw";
import questionStickerRaw from "./icons/general/icon_question_sticker.svg?raw"; // 「其他」（12-08 Lulu：畫一個 ? 的 icon）
import "./scribble.css"; // 貼紙是塗色的，載進來時一筆一筆塗上去
const kindSticker = (raw) => raw.replace("<svg ", '<svg class="ds-kind-sticker" aria-hidden="true" ');
export const TRANSPORT_STICKERS = {
  "飛機": kindSticker(flightStickerRaw), "火車": kindSticker(trainStickerRaw), "巴士": kindSticker(busStickerRaw),
  "船": kindSticker(shipStickerRaw), "租車": kindSticker(carStickerRaw), "通票": kindSticker(ticketStickerRaw),
  "其他": kindSticker(questionStickerRaw),
};

// 交通表單「種類」選項裡的小圖示：同一組 icon 的 outlined 版，線色跟著文字走（12-08 Lulu「這裡面的 icon 也要變成 outline 的樣式」）
import flightLineRaw from "./icons/general/icon_flight_outlined.svg?raw";
import trainLineRaw from "./icons/general/icon_train_outlined.svg?raw";
import busLineRaw from "./icons/general/icon_bus_outlined.svg?raw";
import shipLineRaw from "./icons/general/icon_ship_outlined.svg?raw";
import carLineRaw from "./icons/general/icon_car_outlined.svg?raw";
import ticketLineRaw from "./icons/general/icon_ticket_outlined.svg?raw";
import questionLineRaw from "./icons/general/icon_question_outlined.svg?raw";
const kindLine = (raw) => raw.replace("<svg ", '<svg class="i ds-kind-line" aria-hidden="true" ').replace(/(fill|stroke)="#[0-9A-Fa-f]{3,6}"/g, '$1="currentColor"');
export const TRANSPORT_ICONS = {
  "飛機": kindLine(flightLineRaw), "火車": kindLine(trainLineRaw), "巴士": kindLine(busLineRaw),
  "船": kindLine(shipLineRaw), "租車": kindLine(carLineRaw), "通票": kindLine(ticketLineRaw),
  "其他": kindLine(questionLineRaw),
};
