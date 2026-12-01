import {describe, expect, it} from '@jest/globals';

import {moveMyNicknameToFront} from './conquerorNicknames';

describe('moveMyNicknameToFront', () => {
  const nicknames = ['댕뭉', '효림', '루트', 'Swann'];

  it('목록에 있으면 내 닉네임만 맨 앞으로, 나머지 순서는 유지', () => {
    expect(moveMyNicknameToFront(nicknames, '루트')).toEqual([
      '루트',
      '댕뭉',
      '효림',
      'Swann',
    ]);
    expect(moveMyNicknameToFront(nicknames, '댕뭉')).toBe(nicknames);
  });

  it('목록에 없으면 원래 순서', () => {
    expect(moveMyNicknameToFront(nicknames, '없는닉네임')).toBe(nicknames);
  });

  it('닉네임이 없으면(비로그인·비회원) 원래 순서', () => {
    expect(moveMyNicknameToFront(nicknames, undefined)).toBe(nicknames);
    expect(moveMyNicknameToFront(nicknames, '')).toBe(nicknames);
  });
});
