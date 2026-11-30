import React, {useState} from 'react';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import AngleBracketUpIcon from '@/assets/icon/ic_angle_bracket_up.svg';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {useChallengeConquestComplete} from '@/hooks/useChallengeConquestComplete';

// Figma 284:6339 「함께 정복한 사람들」 폴딩 박스. 조회 실패/로딩 중엔 박스만 숨긴다.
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
      <SccPressable
        elementName="place_list_detail_conquerors_toggle"
        accessibilityRole="button"
        accessibilityState={{expanded: isExpanded}}
        onPress={() => setIsExpanded(prev => !prev)}>
        <TitleRow>
          <Title>함께 정복한 사람들</Title>
          {isExpanded ? (
            <AngleBracketUpIcon width={20} height={20} color={color.gray80v2} />
          ) : (
            <AngleBracketDownIcon
              width={20}
              height={20}
              color={color.gray80v2}
            />
          )}
        </TitleRow>
      </SccPressable>
      {isExpanded ? (
        <Body>
          <Guide>
            {`· ${data.challengeDisplayName} 정복하기에 `}
            <GuideEmphasis>참여한 모든 크루</GuideEmphasis>의 닉네임이에요.
          </Guide>
          <Nicknames>{data.participantNicknames.join(' · ')}</Nicknames>
        </Body>
      ) : null}
    </Container>
  );
}

const Container = styled.View`
  padding: 24px 20px 0 20px;
  gap: 16px;
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;

const Title = styled.Text`
  font-size: 20px;
  font-family: ${font.pretendardBold};
  line-height: 28px;
  letter-spacing: -0.4px;
  color: ${color.gray90v2};
`;

const Body = styled.View`
  gap: 12px;
`;

const Guide = styled.Text`
  font-size: 13px;
  font-family: ${font.pretendardRegular};
  line-height: 18px;
  letter-spacing: -0.26px;
  color: ${color.gray50v2};
`;

const GuideEmphasis = styled.Text`
  color: ${color.brand40};
`;

const Nicknames = styled.Text`
  font-size: 15px;
  font-family: ${font.pretendardRegular};
  line-height: 24px;
  letter-spacing: -0.3px;
  color: ${color.gray80v2};
`;
