import React from 'react';
import styled from 'styled-components/native';

import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

import {formatCinemaDate} from './cinemaTab';

export default function CinemaSectionHeader({
  title,
  updatedDate,
}: {
  title: string;
  updatedDate?: string | null;
}) {
  return (
    <Header>
      <Title>{keepWordsTogether(title)}</Title>
      {updatedDate ? (
        <DateText>{formatCinemaDate(updatedDate)}</DateText>
      ) : null}
    </Header>
  );
}

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

// flex: 1 — 측정 폭(intrinsic)에 기대면 Android 가 텍스트 폭을 실제보다 좁게 재서 마지막 글자가
// 다음 줄로 밀려 잘린 적이 있다(`장애인콜택시 승하차` → `승하`). 남는 폭 전체를 주면 측정 오차와 무관하다.
const Title = styled.Text`
  flex: 1;
  font-family: ${font.pretendardSemibold};
  font-size: 18px;
  line-height: 26px;
  color: ${color.gray90};
`;

const DateText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;
