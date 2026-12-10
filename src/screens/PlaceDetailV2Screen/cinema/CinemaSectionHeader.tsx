import React from 'react';
import styled from 'styled-components/native';

import {color} from '@/constant/color';
import {font} from '@/constant/font';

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
      <Title>{title}</Title>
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

const Title = styled.Text`
  flex-shrink: 1;
  font-family: ${font.pretendardSemibold};
  font-size: 18px;
  line-height: 26px;
  letter-spacing: -0.36px;
  color: ${color.gray90};
`;

const DateText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.24px;
  color: ${color.gray50};
`;
