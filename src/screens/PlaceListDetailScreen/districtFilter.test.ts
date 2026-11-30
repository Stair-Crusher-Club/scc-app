import {describe, expect, it} from '@jest/globals';

import {isAddressInDistrict, toDistrictChipLabel} from './districtFilter';

describe('districtFilter', () => {
  it('3글자 이상 자치구만 끝 구를 뗀다', () => {
    expect(toDistrictChipLabel('종로구')).toBe('종로');
    expect(toDistrictChipLabel('영등포구')).toBe('영등포');
    expect(toDistrictChipLabel('중구')).toBe('중구');
  });

  it('주소 토큰이 자치구명과 정확히 같을 때만 매칭한다', () => {
    expect(isAddressInDistrict('서울 종로구 종로 1', '종로구')).toBe(true);
    expect(isAddressInDistrict('서울특별시  중구 세종대로 110', '중구')).toBe(
      true,
    );
    expect(isAddressInDistrict('서울 종로구 종로 1', '중구')).toBe(false);
    expect(isAddressInDistrict('서울 중구청로 1', '중구')).toBe(false);
    expect(isAddressInDistrict('', '중구')).toBe(false);
    expect(isAddressInDistrict(null, '중구')).toBe(false);
  });
});
