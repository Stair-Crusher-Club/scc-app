import {describe, expect, it} from '@jest/globals';

import {groupScreensBySeatPosition} from './cinemaSeatPosition';

describe('groupScreensBySeatPosition', () => {
  it('위치별로 묶고 맨 뒷줄 → 맨 앞줄 → … 순서, 빈 그룹은 뺀다', () => {
    const groups = groupScreensBySeatPosition([
      {name: 'IMAX', seatPosition: 'FRONTMOST' as const},
      {name: '5관', seatPosition: 'BACKMOST' as const},
      {name: '6관', seatPosition: 'FRONTMOST' as const},
      {name: '4DX', seatPosition: 'NONE' as const},
    ]);
    expect(
      groups.map(g => [g.seatPosition, g.screens.map(s => s.name)]),
    ).toEqual([
      ['BACKMOST', ['5관']],
      ['FRONTMOST', ['IMAX', '6관']],
      ['NONE', ['4DX']],
    ]);
  });
});
