/**
 * 브랜드 마커 SVG(장소의 customMarkerIcon)에서 접근레벨 색으로 바꿀 부분의 색.
 * 올리브영 핀(Figma 166:7071, dev CTPL 실측)은 핀 몸통만 이 값이고 로고 원·외곽선은 `white` 다.
 * ponytail: 브랜드마다 몸통색이 다르면 여기에 값이 늘어난다 — 새 브랜드 SVG 는 몸통을 이 값으로 칠해 받는다.
 */
const BRAND_MARKER_BODY_COLOR = /#06903B/gi;

/** 브랜드 핀 몸통색만 접근레벨 색으로 바꾼다. 로고(white 등) 다른 색은 그대로 둔다. */
export function recolorBrandMarkerSvg(svg: string, levelColor: string): string {
  return svg.replace(BRAND_MARKER_BODY_COLOR, levelColor);
}

// (SVG, 색) → 치환 결과. 지도 마커 수백 개 × 렌더마다 3KB 문자열 치환을 하지 않고, 같은 입력엔
// 같은 문자열을 돌려준다. ponytail: 상한 없음 — 브랜드 SVG 종류 × 레벨 색(8)이라 작다.
const recolorCache = new Map<string, Map<string, string>>();

export function getLevelColoredBrandMarkerSvg(
  svg: string,
  levelColor: string,
): string {
  let byColor = recolorCache.get(svg);
  if (!byColor) {
    byColor = new Map();
    recolorCache.set(svg, byColor);
  }
  let recolored = byColor.get(levelColor);
  if (recolored === undefined) {
    recolored = recolorBrandMarkerSvg(svg, levelColor);
    byColor.set(levelColor, recolored);
  }
  return recolored;
}
