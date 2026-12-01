import {describe, expect, it} from '@jest/globals';

import {recolorBrandMarkerSvg} from './brandMarkerSvg';

describe('recolorBrandMarkerSvg', () => {
  it('핀 몸통색(#06903B, 대소문자 무관)만 레벨 색으로 바꾸고 흰 로고는 유지한다', () => {
    const svg =
      '<path d="M0" fill="#06903B"/><path d="M1" fill="white"/><path d="M2" fill="#06903b"/>';
    expect(recolorBrandMarkerSvg(svg, '#E52123')).toBe(
      '<path d="M0" fill="#E52123"/><path d="M1" fill="white"/><path d="M2" fill="#E52123"/>',
    );
  });

  it('몸통색이 없는 SVG 는 그대로 돌려준다', () => {
    const svg = '<path fill="#123456"/>';
    expect(recolorBrandMarkerSvg(svg, '#E52123')).toBe(svg);
  });
});
