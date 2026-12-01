import {describe, expect, it} from '@jest/globals';

import {PlaceListItem} from '@/generated-sources/openapi';

import {toPlaceMarkerItem} from './MarkerItem';

const BRAND = {defaultSvg: '<svg fill="#06903B"/>', focusedSvg: null};

function itemOf(overrides: Partial<PlaceListItem>): PlaceListItem {
  return {
    place: {
      id: 'PLC_1',
      name: '올리브영 정자점',
      address: '경기 성남시',
      category: 'CAFE',
    } as PlaceListItem['place'],
    building: {
      id: 'BLD_1',
      address: '경기 성남시',
    } as PlaceListItem['building'],
    hasBuildingAccessibility: false,
    hasPlaceAccessibility: true,
    isAccessibilityRegistrable: true,
    accessibilityInfo: {
      accessibilityScore: 3,
    } as PlaceListItem['accessibilityInfo'],
    ...overrides,
  };
}

describe('toPlaceMarkerItem customMarkerIcon', () => {
  it('접근성 등록된 브랜드 장소는 brandMarkerIcon 을 싣고 레벨은 점수 그대로', () => {
    const marker = toPlaceMarkerItem(itemOf({customMarkerIcon: BRAND}));
    expect(marker.brandMarkerIcon).toBe(BRAND);
    expect(marker.markerIcon).toEqual({icon: 'cafe', level: '3'});
  });

  it('미등록 브랜드 장소는 brandMarkerIcon 없이 회색 점(default/none)', () => {
    const marker = toPlaceMarkerItem(
      itemOf({
        customMarkerIcon: BRAND,
        hasPlaceAccessibility: false,
        accessibilityInfo: undefined,
      }),
    );
    expect(marker.brandMarkerIcon).toBeUndefined();
    expect(marker.markerIcon).toEqual({icon: 'default', level: 'none'});
  });

  it('customMarkerIcon 이 없으면 기존 카테고리 핀 그대로', () => {
    const marker = toPlaceMarkerItem(itemOf({}));
    expect(marker.brandMarkerIcon).toBeUndefined();
    expect(marker.markerIcon).toEqual({icon: 'cafe', level: '3'});
  });
});
