import {useQuery} from '@tanstack/react-query';

import {
  Building,
  Place,
  PlaceListNameChipDto,
  PlaceSpecialAccessibilityDto,
} from '@/generated-sources/openapi';
import useAppComponents from '@/hooks/useAppComponents';

export interface PlaceDetailV2Data {
  place?: Place;
  building?: Building;
  isAccessibilityRegistrable?: boolean;
  accessibilityScore?: number;
  kakaoPlaceId?: string;
  specialAccessibility?: PlaceSpecialAccessibilityDto;
  placeListNameChips?: PlaceListNameChipDto[];
}

/**
 * ['PlaceDetailV2', placeId] 캐시의 유일한 queryFn 소유자.
 * 소비처(PDP·리뷰 폼)마다 queryFn을 따로 두면 서로의 필드(specialAccessibility 등)를 덮어쓴다.
 */
export function usePlaceDetailV2Query(
  placeId: string | undefined,
  initialData?: PlaceDetailV2Data,
) {
  const {api} = useAppComponents();
  return useQuery<PlaceDetailV2Data>({
    initialData,
    queryKey: ['PlaceDetailV2', placeId],
    queryFn: async () => {
      const result = await api.getPlaceWithBuildingPost({
        placeId: placeId ?? '',
      });
      const kakaoVendor = result.data.vendorPlaceIds?.find(
        v => v.vendorType === 'KAKAO',
      );
      return {
        place: result.data.place,
        building: result.data.building,
        isAccessibilityRegistrable: result.data.isAccessibilityRegistrable,
        accessibilityScore: result.data.accessibilityInfo?.accessibilityScore,
        kakaoPlaceId: kakaoVendor?.vendorPlaceId,
        specialAccessibility: result.data.specialAccessibility,
        placeListNameChips: result.data.placeListNameChips,
      };
    },
  });
}
