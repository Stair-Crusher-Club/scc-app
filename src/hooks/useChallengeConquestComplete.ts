import {useQuery} from '@tanstack/react-query';

import useAppComponents from './useAppComponents';

/** 챌린지 정복 완료 화면(권역 카드) 데이터 — 정복자 닉네임 + 카드(저장리스트). */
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
