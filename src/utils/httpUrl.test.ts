import {describe, expect, it} from '@jest/globals';

import {isHttpUrl} from './httpUrl';

describe('isHttpUrl', () => {
  it('http/https 는 허용', () => {
    expect(isHttpUrl('https://example.com/a?b=1')).toBe(true);
    expect(isHttpUrl(' HTTP://example.com')).toBe(true);
  });

  it('그 외 스킴/비정상 값은 거부', () => {
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('JaVaScRiPt:alert(1)')).toBe(false);
    expect(isHttpUrl('data:text/html,x')).toBe(false);
    expect(isHttpUrl('//evil.com')).toBe(false);
    expect(isHttpUrl('https://')).toBe(false);
    expect(isHttpUrl('')).toBe(false);
    expect(isHttpUrl(undefined)).toBe(false);
  });
});
