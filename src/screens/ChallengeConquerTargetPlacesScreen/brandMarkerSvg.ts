/**
 * 브랜드 마커 SVG(CTPL markerIcon)에서 접근레벨 색으로 바꿀 부분의 색.
 * 올리브영 핀(Figma 166:7071, dev CTPL 실측)은 핀 몸통만 이 값이고 로고 원·외곽선은 `white` 다.
 * ponytail: 브랜드마다 몸통색이 다르면 여기에 값이 늘어난다 — 새 브랜드 SVG 는 몸통을 이 값으로 칠해 받는다.
 */
const BRAND_MARKER_BODY_COLOR = /#06903B/gi;

/** 브랜드 핀 몸통색만 접근레벨 색으로 바꾼다. 로고(white 등) 다른 색은 그대로 둔다. */
export function recolorBrandMarkerSvg(svg: string, levelColor: string): string {
  return svg.replace(BRAND_MARKER_BODY_COLOR, levelColor);
}
