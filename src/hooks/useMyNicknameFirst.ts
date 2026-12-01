import {useAtomValue} from 'jotai';
import {useMemo} from 'react';

import {myNicknameAtom} from '@/atoms/Auth';
import {moveMyNicknameToFront} from '@/utils/conquerorNicknames';

/** 정복자 닉네임 목록에서 로그인한 내 닉네임을 맨 앞으로. 비회원·비로그인이면 원래 순서. */
export function useMyNicknameFirst(nicknames: string[]): string[] {
  const myNickname = useAtomValue(myNicknameAtom);
  return useMemo(
    () => moveMyNicknameToFront(nicknames, myNickname),
    [nicknames, myNickname],
  );
}
