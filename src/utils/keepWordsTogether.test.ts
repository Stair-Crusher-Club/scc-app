import {expect, it} from '@jest/globals';

import {keepWordsTogether} from './keepWordsTogether';

it('띄어쓰기 사이만 줄바꿈 가능하게 글자 사이에 WORD JOINER 를 넣는다', () => {
  expect(keepWordsTogether('휠체어석 맨 뒷줄')).toBe('휠⁠체⁠어⁠석 맨 뒷⁠줄');
  expect(keepWordsTogether('윤진쓰 · 배리어')).toBe('윤⁠진⁠쓰 · 배⁠리⁠어');
});
