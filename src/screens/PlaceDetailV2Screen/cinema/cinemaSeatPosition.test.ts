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
      ['FRONTMOST', ['6관', 'IMAX']],
      ['NONE', ['4DX']],
    ]);
  });

  it('그룹 안은 숫자관 자연 정렬 먼저, 이름관은 시트 순서로 뒤에', () => {
    const groups = groupScreensBySeatPosition(
      ['4DX', '10관', 'SCREENX', '2관', '1관'].map(name => ({
        name,
        seatPosition: 'BACKMOST' as const,
      })),
    );
    expect(groups[0].screens.map(s => s.name)).toEqual([
      '1관',
      '2관',
      '10관',
      '4DX',
      'SCREENX',
    ]);
  });
});
