import React from 'react';
import {ScrollView} from 'react-native';
import styled from 'styled-components/native';

import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {useMyNicknameFirst} from '@/hooks/useMyNicknameFirst';
import BottomSheet from '@/modals/BottomSheet/BottomSheet';

// Figma 322:8408 — 정복자 닉네임 바텀시트. 높이는 내용에 맞추고 최대 560(Figma), 넘치면 닉네임 문단만 스크롤.
export default function ConquerorNicknamesBottomSheet({
  isVisible,
  nicknames,
  onClose,
}: {
  isVisible: boolean;
  nicknames: string[];
  onClose: () => void;
}) {
  const orderedNicknames = useMyNicknameFirst(nicknames);
  return (
    <BottomSheet isVisible={isVisible} onPressBackground={onClose}>
      <Sheet>
        <Handle />
        <TitleRow>
          <Title>
            정복자 닉네임 <TitleCount>{`${nicknames.length}명`}</TitleCount>
          </Title>
          <SccTouchableOpacity
            elementName="conqueror_nicknames_bottom_sheet_close"
            accessibilityRole="button"
            accessibilityLabel="닫기"
            activeOpacity={0.8}
            hitSlop={14}
            onPress={onClose}>
            <CloseGlyph>✕</CloseGlyph>
          </SccTouchableOpacity>
        </TitleRow>
        <ScrollView style={{flexGrow: 0, flexShrink: 1}}>
          <Body>{orderedNicknames.join(' · ')}</Body>
        </ScrollView>
      </Sheet>
    </BottomSheet>
  );
}

const Sheet = styled.View`
  max-height: 560px;
  padding: 12px 20px 24px 20px;
  gap: 14px;
`;

const Handle = styled.View`
  align-self: center;
  width: 40px;
  height: 4px;
  border-radius: 2px;
  background-color: ${color.conquestSheetHandle};
`;

// Figma 322:8410 header 높이 21 — 대체 폰트 ✕ 의 font padding 이 행을 키우지 않게 고정한다.
const TitleRow = styled.View`
  height: 21px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.Text`
  font-size: 18px;
  font-family: ${font.pretendardBold};
  line-height: 21.5px;
  color: ${color.conquestTitle};
`;

const TitleCount = styled.Text`
  color: ${color.brand30};
`;

// ✕ 는 Pretendard 에 없어 대체 폰트로 그려진다 — line-height 를 고정하지 않으면 대체 폰트의
// 더 큰 줄 높이로 헤더 행이 커져 제목·본문이 밀린다(실측 +2.5/+5.6dp).
const CloseGlyph = styled.Text`
  font-size: 18px;
  line-height: 21.5px;
  font-family: ${font.pretendardMedium};
  color: ${color.conquestMuted};
`;

const Body = styled.Text`
  font-size: 14px;
  font-family: ${font.pretendardRegular};
  line-height: 25.2px;
  color: ${color.conquestBody};
`;
