import React from 'react';
import {Dimensions, ScrollView} from 'react-native';
import styled from 'styled-components/native';

import CloseIcon from '@/assets/icon/close.svg';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import BottomSheet from '@/modals/BottomSheet/BottomSheet';

const BODY_MAX_HEIGHT = Dimensions.get('window').height * 0.6;

// Figma 322:8360 — 정복자 닉네임 바텀시트.
export default function ConquerorNicknamesBottomSheet({
  isVisible,
  nicknames,
  onClose,
}: {
  isVisible: boolean;
  nicknames: string[];
  onClose: () => void;
}) {
  return (
    <BottomSheet isVisible={isVisible} onPressBackground={onClose}>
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
          <CloseIcon width={20} height={20} color={color.gray80v2} />
        </SccTouchableOpacity>
      </TitleRow>
      <ScrollView
        style={{maxHeight: BODY_MAX_HEIGHT}}
        contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 24}}>
        <Body>{nicknames.join(' · ')}</Body>
      </ScrollView>
    </BottomSheet>
  );
}

const Handle = styled.View`
  align-self: center;
  width: 36px;
  height: 4px;
  margin-top: 10px;
  border-radius: 2px;
  background-color: ${color.gray20v2};
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 16px 20px;
`;

const Title = styled.Text`
  font-size: 18px;
  font-family: ${font.pretendardBold};
  line-height: 26px;
  letter-spacing: -0.36px;
  color: ${color.gray90v2};
`;

const TitleCount = styled.Text`
  color: ${color.brand40};
`;

const Body = styled.Text`
  font-size: 15px;
  font-family: ${font.pretendardRegular};
  line-height: 24px;
  letter-spacing: -0.3px;
  color: ${color.gray80v2};
`;
