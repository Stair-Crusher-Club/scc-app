import {useQuery} from '@tanstack/react-query';

import useAppComponents from './useAppComponents';

/**
 * 챌린지 정복 완료 데이터(정복자 닉네임 + 연결 저장리스트). 권역 카드 화면과
 * 저장리스트 상세의 「함께 정복한 사람들」이 같은 캐시를 공유한다.
 */
export function useChallengeConquestComplete(
  challengeId: string | null | undefined,
) {
  const {api} = useAppComponents();
  return useQuery({
    queryKey: ['ChallengeConquestComplete', challengeId],
    queryFn: async () => {
      if (!challengeId) {
        throw new Error('challengeId 가 없습니다.');
      }
      return (await api.getChallengeConquestComplete({challengeId})).data;
    },
    enabled: !!challengeId,
  });
}
