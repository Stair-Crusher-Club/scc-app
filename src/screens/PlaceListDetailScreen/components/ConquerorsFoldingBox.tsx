import React, {useState} from 'react';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import AngleBracketUpIcon from '@/assets/icon/ic_angle_bracket_up.svg';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {useChallengeConquestComplete} from '@/hooks/useChallengeConquestComplete';

// Figma 284:6339 「함께 정복한 사람들」 폴딩 박스. 접힘 = divider + 타이틀 행만. 조회 실패/로딩 중엔 박스만 숨긴다.
export default function ConquerorsFoldingBox({
  challengeId,
}: {
  challengeId: string;
}) {
  const {data} = useChallengeConquestComplete(challengeId);
  const [isExpanded, setIsExpanded] = useState(true);
  if (!data) {
    return null;
  }
  return (
    <Container>
      <Divider />
      <SccPressable
        elementName="place_list_detail_conquerors_toggle"
        accessibilityRole="button"
        accessibilityState={{expanded: isExpanded}}
        onPress={() => setIsExpanded(prev => !prev)}>
        <TitleRow>
          <Title>함께 정복한 사람들</Title>
          {isExpanded ? (
            <AngleBracketUpIcon
              width={16}
              height={16}
              color={color.conquestTitle}
            />
          ) : (
            <AngleBracketDownIcon
              width={16}
              height={16}
              color={color.conquestTitle}
            />
          )}
        </TitleRow>
      </SccPressable>
      {isExpanded ? (
        <>
          <Guide>
            {`· ${data.challengeDisplayName} 정복하기에 `}
            <GuideEmphasis>참여한 모든 크루</GuideEmphasis>의 닉네임이에요.
          </Guide>
          <Nicknames>{data.participantNicknames.join(' · ')}</Nicknames>
        </>
      ) : null}
    </Container>
  );
}

// Figma 286:6690 — 통이미지 배경과 이어지는 하늘색 섹션.
const Container = styled.View`
  padding: 8px 24px 32px 24px;
  gap: 8px;
  background-color: ${color.conquestSkyBg};
`;

// Figma 286:6691: #121214, 노드 opacity 0.15.
const Divider = styled.View`
  height: 1px;
  background-color: ${color.conquestTitle};
  opacity: 0.15;
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 20px 0 12px 0;
  gap: 6px;
`;

const Title = styled.Text`
  font-size: 20px;
  font-family: ${font.pretendardBold};
  line-height: 23.9px;
  color: ${color.conquestTitle};
`;

const Guide = styled.Text`
  font-size: 14px;
  font-family: ${font.pretendardRegular};
  line-height: 16.7px;
  color: ${color.conquestBody};
`;

const GuideEmphasis = styled.Text`
  color: ${color.brand30};
`;

const Nicknames = styled.Text`
  font-size: 14px;
  font-family: ${font.pretendardRegular};
  line-height: 25.2px;
  color: ${color.conquestBody};
`;
