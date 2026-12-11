import React from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import styled from 'styled-components/native';

import {SccButton} from '@/components/atoms';
import {color} from '@/constant/color';

// 영화관 데이터는 일반 등록/리뷰/신고 폼에 맞지 않아 V2BottomBar 대신 자유 의견 남기기만 둔다.
export default function CinemaBottomBar({onPress}: {onPress: () => void}) {
  const insets = useSafeAreaInsets();
  return (
    <Container bottomInset={insets.bottom}>
      <SccButton
        text="의견 남기기"
        elementName="cinema_pdp_leave_comment"
        onPress={onPress}
      />
    </Container>
  );
}

// V2BottomBar 의 Container 와 같은 모양
const Container = styled.View<{bottomInset: number}>`
  background-color: ${color.white};
  shadow-color: #000;
  shadow-offset: 0px -4px;
  shadow-opacity: 0.12;
  shadow-radius: 16px;
  padding-top: 12px;
  padding-bottom: ${({bottomInset}) => 24 + bottomInset}px;
  padding-horizontal: 20px;
`;
