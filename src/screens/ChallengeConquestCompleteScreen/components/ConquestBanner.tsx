import React from 'react';

import {SccPressable} from '@/components/SccPressable';
import SccRemoteImage from '@/components/SccRemoteImage';

// Figma 322:7577 배너 — 운영이 어드민에서 올린 통이미지(N명이 이미지에 박혀 있다). 탭 → 정복자 닉네임 바텀시트.
export default function ConquestBanner({
  imageUrl,
  displayName,
  participantCount,
  onPress,
}: {
  imageUrl: string;
  displayName: string;
  participantCount: number;
  onPress: () => void;
}) {
  return (
    <SccPressable
      elementName="challenge_conquest_complete_banner"
      accessibilityRole="button"
      accessibilityLabel={`${participantCount}명과 함께 ${displayName} 정복 완료! 정복자 닉네임 보기`}
      onPress={onPress}>
      {/* contain: 크기를 알기 전 임시 높이로 Glide centerCrop 이 구워지는 함정 회피(PlaceListDetail 통이미지와 동일).
          자동 높이라 최종 비율은 원본과 같아 여백 없이 폭에 맞는다. */}
      <SccRemoteImage imageUrl={imageUrl} resizeMode="contain" />
    </SccPressable>
  );
}
