import {atom, useAtom, useSetAtom} from 'jotai';

import {atomForLocal} from '@/atoms/atomForLocal';
import {User} from '@/generated-sources/openapi';
import useAppComponents from '@/hooks/useAppComponents';
import Logger from '@/logging/Logger';
import {logDebug} from '@/utils/DebugUtils';
import {useEffect} from 'react';

const userInfoAtom = atomForLocal<User>('userInfo');

export const ANONYMOUS_USER_TEMPLATE: User = {
  id: '0',
  nickname: '비회원',
  mobilityTools: [],
  isNewsLetterSubscriptionAgreed: false,
  isMarketingPushAgreed: false,
  interestedRegionIds: [],
  interestedThemes: [],
};

// 비회원(익명) 판별의 단일 소스. nickname이 '비회원'이거나 레거시 id '0'이면 익명.
// atom(React)과 RootScreen의 storage 기반 게이트가 이 predicate를 공유한다.
export function isAnonymousUser(
  userInfo: {id?: string; nickname?: string} | null | undefined,
): boolean {
  return (
    userInfo?.id === '0' ||
    userInfo?.nickname === ANONYMOUS_USER_TEMPLATE.nickname
  );
}

export const isAnonymousUserAtom = atom(get =>
  isAnonymousUser(get(userInfoAtom)),
);

/** 로그인한 회원의 닉네임. 비로그인·비회원이면 undefined. (useMe 와 달리 userInfo 동기화 API 를 부르지 않는다) */
export const myNicknameAtom = atom(get => {
  const userInfo = get(userInfoAtom);
  return isAnonymousUser(userInfo) ? undefined : userInfo?.nickname;
});

export const accessTokenAtom = atomForLocal<string>('scc-token');

export const featureFlagAtom = atom<{
  isAlbumUploadAllowed: boolean;
  hasBeenCrew: boolean;
  // 서버 FeatureFlag enum 의 enabled list. dev/sandbox 는 자동 전부 활성.
  enabledFlags: Set<string>;
} | null>(null);

// Key: 실험 이름 (e.g., 'UPVOTE_BUTTON_STYLE')
// Value: { variant: 배정된 variant, availableVariants: 가능한 variant 목록 }
export const experimentAtom = atom<Record<
  string,
  {variant: string; availableVariants: string[]}
> | null>(null);

// DevTool용 로컬 오버라이드 (앱 재시작 시 초기화됨, DB 저장 안 함)
export const experimentOverrideAtom = atom<Record<string, string>>({});

// useMe hook - centralized userInfo management
export function useMe() {
  const {api} = useAppComponents();
  const [userInfo, _setUserInfoAtom] = useAtom(userInfoAtom);
  const setFeatureFlag = useSetAtom(featureFlagAtom);
  const setExperiment = useSetAtom(experimentAtom);

  const _syncUserInfo = async (newUserInfo: User) => {
    logDebug('syncUserInfo', newUserInfo);

    // 레거시; 과거에 비회원 유저의 id를 '0'으로 저장하던 시기를 처리하기 위한 로직.
    if (newUserInfo?.id === '0') {
      _setUserInfoAtom(ANONYMOUS_USER_TEMPLATE);
      setExperiment(null);
      return;
    }

    // 이 함수의 목적은 userInfo.id를 기반으로 userInfo를 갱신하는 것이므로,
    // userInfo 혹은 userInfo.id가 null인 경우는 sync를 스킵한다.
    if (newUserInfo?.id == null) {
      setExperiment(null);
      return;
    }

    // 비회원 유저이더라도 userInfo.id는 올바르게 채번되어 있으므로 Logger에 userId를 세팅해준다.
    await Logger.setUserId(newUserInfo?.id!);

    // 이후 작업은 IDENTIFIED 유저에 대해서만 진행한다.
    if (newUserInfo?.nickname === ANONYMOUS_USER_TEMPLATE.nickname) {
      setExperiment(null);
      return;
    }

    // 이미 저장된 유저 정보가 있으면 상태 업데이트
    // 메인화면 진입 시마다 새로 유저 정보를 업데이트한다.
    const {data} = await api.getUserInfoGet();
    _setUserInfoAtom(data.user);
    setFeatureFlag({
      isAlbumUploadAllowed: data.isAlbumUploadAllowed ?? false,
      hasBeenCrew: data.hasBeenCrew ?? false,
      enabledFlags: new Set(data.flags ?? []),
    });

    // 실험 배정 파싱
    const experimentsMap: Record<
      string,
      {variant: string; availableVariants: string[]}
    > = {};
    data.experiments?.forEach(exp => {
      if (exp.experiment?.name && exp.variant) {
        experimentsMap[exp.experiment.name] = {
          variant: exp.variant,
          availableVariants: exp.experiment.variants?.map(v => v.name) ?? [],
        };
      }
    });
    setExperiment(experimentsMap);
  };

  const setUserInfo = async (user: User) => {
    _setUserInfoAtom(user);
    // fire-and-forget: 401 등은 axios interceptor 가 토큰 정리 + 로그인 리다이렉트로
    // 처리하므로 여기서 unhandled rejection 으로 새지 않게 catch 한다.
    _syncUserInfo(user).catch(e => logDebug('syncUserInfo failed', e));
  };

  const syncUserInfo = async () => {
    userInfo && (await _syncUserInfo(userInfo));
  };

  // Auto-sync when userInfo is loaded from storage
  useEffect(() => {
    if (
      userInfo &&
      userInfo.id &&
      userInfo.nickname !== ANONYMOUS_USER_TEMPLATE.nickname
    ) {
      // catch: 만료/로그아웃 후 getUserInfo 401 은 interceptor 가 처리하므로
      // unhandled rejection 으로 새지 않게 한다 (웹 dev 오버레이 블락 방지).
      _syncUserInfo(userInfo).catch(e => logDebug('syncUserInfo failed', e));
    }
  }, [userInfo?.id]);

  return {userInfo, setUserInfo, syncUserInfo};
}
