import React from 'react';
import styled from 'styled-components/native';

import ProfileBuggyIcon from '@/assets/icon/ic_profile_buggy.svg';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

// Figma 495:2115 정복자 목록 — PDP 정복자 탭(V2ConquerorTab)과 같은 행 치수(72, 아바타 32).
export default function CinemaCrusherList({crushers}: {crushers: string[]}) {
  if (crushers.length === 0) {
    return (
      <EmptyText>{keepWordsTogether('정복자 정보가 아직 없어요')}</EmptyText>
    );
  }
  return (
    <Container>
      {crushers.map((name, index) => (
        <React.Fragment key={`${name}-${index}`}>
          {index > 0 ? <RowDivider /> : null}
          <CrusherRow>
            <ProfileIconContainer>
              <ProfileBuggyIcon width={18} height={20.75} />
            </ProfileIconContainer>
            <UserName>{name}</UserName>
          </CrusherRow>
        </React.Fragment>
      ))}
    </Container>
  );
}

const Container = styled.View`
  background-color: ${color.white};
`;

const CrusherRow = styled.View`
  padding-horizontal: 20px;
  min-height: 72px;
  flex-direction: row;
  align-items: center;
  gap: 12px;
`;

const ProfileIconContainer = styled.View`
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background-color: ${color.gray10};
  border-width: 1px;
  border-color: ${color.gray20};
  align-items: center;
  justify-content: center;
`;

const UserName = styled.Text`
  font-family: ${font.pretendardMedium};
  font-size: 15px;
  line-height: 22px;
  color: ${color.gray90};
`;

const RowDivider = styled.View`
  height: 1px;
  background-color: ${color.gray20};
`;

const EmptyText = styled.Text`
  padding: 40px 20px;
  text-align: center;
  font-family: ${font.pretendardRegular};
  font-size: 15px;
  line-height: 24px;
  color: ${color.gray50};
`;
