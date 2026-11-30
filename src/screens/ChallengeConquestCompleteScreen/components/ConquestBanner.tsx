import React from 'react';
import styled from 'styled-components/native';

import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';

// Figma 283:6322 배너(350x112). 탭 → 정복자 닉네임 바텀시트.
export default function ConquestBanner({
  displayName,
  participantCount,
  onPress,
}: {
  displayName: string;
  participantCount: number;
  onPress: () => void;
}) {
  return (
    <SccPressable
      elementName="challenge_conquest_complete_banner"
      accessibilityRole="button"
      onPress={onPress}>
      <Container>
        <TextColumn>
          <Headline>
            <HeadlineEmphasis>{`${participantCount}명`}</HeadlineEmphasis>
            {'과 함께\n'}
            {`${displayName} 정복 완료!`}
          </Headline>
          <Caption numberOfLines={1}>
            {`${participantCount}명을 누르면 정복자 닉네임을 볼 수 있어요 ›`}
          </Caption>
        </TextColumn>
        {/* TODO(figma-asset): 322:7577 배너 일러스트 */}
        <IllustrationPlaceholder />
      </Container>
    </SccPressable>
  );
}

const Container = styled.View`
  flex-direction: row;
  align-items: center;
  height: 112px;
  padding-left: 16px;
  border-radius: 4px;
  background-color: ${color.brand10};
  overflow: hidden;
`;

const TextColumn = styled.View`
  flex: 1;
  gap: 8px;
`;

const Headline = styled.Text`
  font-size: 22px;
  font-family: ${font.pretendardExtraBold};
  line-height: 28px;
  letter-spacing: -0.44px;
  color: ${color.brand50};
`;

const HeadlineEmphasis = styled.Text`
  color: ${color.brand30};
`;

const Caption = styled.Text`
  font-size: 11px;
  font-family: ${font.pretendardMedium};
  line-height: 16px;
  color: ${color.brand50};
`;

const IllustrationPlaceholder = styled.View`
  width: 112px;
  height: 112px;
`;
