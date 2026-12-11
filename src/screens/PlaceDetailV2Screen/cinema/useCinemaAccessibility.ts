import {useQuery} from '@tanstack/react-query';

import useAppComponents from '@/hooks/useAppComponents';

/** 영화관 상세(spec R5) 데이터. CINEMA 특수 접근성이 있는 장소에서만 부른다. */
export function useCinemaAccessibility(placeId: string) {
  const {api} = useAppComponents();
  return useQuery({
    queryKey: ['PlaceDetailV2', placeId, 'CinemaAccessibility'],
    queryFn: async () => (await api.getCinemaAccessibility({placeId})).data,
  });
}
