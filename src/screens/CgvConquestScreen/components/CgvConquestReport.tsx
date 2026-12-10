import React from 'react';
import {StyleSheet} from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import styled from 'styled-components/native';

import StampIcon from '@/assets/img/cgv_conquest/stamp_color_02.svg';
import {color} from '@/constant/color';
import {font} from '@/constant/font';

import {
  ALL_BACKMOST_THEATERS,
  ALL_FRONTMOST_THEATERS,
  CGV_THEATER_COUNT,
  EDITOR_COMMENT_TAG_STYLE,
  EDITOR_COMMENTS,
  PARTICIPANTS_TEXT,
  PERIOD_TEXT,
  SEAT_DISTRIBUTION,
  SEAT_DISTRIBUTION_BASE_SCREENS,
} from '../cgvConquestConstants';

const heroBackground = require('@/assets/img/cgv_conquest/hero_bg.jpg');

// Figma 541:316 막대: 60.5% → 55px 비율(≈0.9px/%) 그대로.
const BAR_PX_PER_PERCENT = 0.9;

// Figma 541:17 「상세 이미지」 영역 — 히어로 배경 + 타이틀 + CGV 챌린지 리포트 카드.
export default function CgvConquestReport() {
  return (
    <Container>
      <HeroImage source={heroBackground} resizeMode="cover" />
      <GradientWrapper pointerEvents="none">
        <Svg
          style={StyleSheet.absoluteFillObject}
          preserveAspectRatio="none"
          viewBox="0 0 1 1">
          <Defs>
            <SvgLinearGradient id="cgvHeroGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.002" stopColor={color.cgvHeroGradientTop} />
              <Stop offset="0.566" stopColor={color.cgvHeroBg} />
            </SvgLinearGradient>
          </Defs>
          <Rect width="1" height="1" fill="url(#cgvHeroGrad)" />
        </Svg>
      </GradientWrapper>
      <TitleBlock>
        <Eyebrow>키워드 정복 챌린지</Eyebrow>
        <HeroTitle>{`서울 CGV ${CGV_THEATER_COUNT}곳,\n접근성 정보 총정리`}</HeroTitle>
      </TitleBlock>

      <ReportCard>
        <Head>
          <ReportTitle>{`서울 CGV ${CGV_THEATER_COUNT}곳\n접근성 리포트`}</ReportTitle>
          <ReportHeaderBox>
            <ReportHeaderRow>
              <ReportHeaderLabel>참여자</ReportHeaderLabel>
              <ReportHeaderValue>{PARTICIPANTS_TEXT}</ReportHeaderValue>
            </ReportHeaderRow>
            <ReportHeaderRow>
              <ReportHeaderLabel>기간</ReportHeaderLabel>
              <ReportHeaderValue>{PERIOD_TEXT}</ReportHeaderValue>
            </ReportHeaderRow>
          </ReportHeaderBox>
        </Head>

        <Block>
          <BlockTitle>휠체어석 위치 분포</BlockTitle>
          <BlockCaption>
            {`조사한 상영관 ${SEAT_DISTRIBUTION_BASE_SCREENS}관 기준`}
          </BlockCaption>
          <RuledList>
            <TableHeadRow>
              <PositionCell>
                <TableHeadText>위치</TableHeadText>
              </PositionCell>
              <CountCell>
                <TableHeadText>상영관</TableHeadText>
              </CountCell>
              <RatioCell>
                <TableHeadText>비율</TableHeadText>
              </RatioCell>
            </TableHeadRow>
            <ThickRule />
            {SEAT_DISTRIBUTION.map((row, index) => (
              <React.Fragment key={row.label}>
                {index > 0 ? <ThinRule /> : null}
                <TableRow>
                  <PositionCell>
                    <Swatch style={{backgroundColor: row.color}} />
                    <PositionText>{row.label}</PositionText>
                  </PositionCell>
                  <CountCell>
                    <CellText>{`${row.screens}관`}</CellText>
                  </CountCell>
                  <RatioCell>
                    <Bar
                      style={{
                        backgroundColor: row.color,
                        width: Math.max(
                          2,
                          Math.round(row.ratio * BAR_PX_PER_PERCENT),
                        ),
                      }}
                    />
                    <CellText>{`${row.ratio.toFixed(1)}%`}</CellText>
                  </RatioCell>
                </TableRow>
              </React.Fragment>
            ))}
            <ThickRule />
          </RuledList>
        </Block>

        <TheaterListBlock
          title="휠체어석이 모두 맨 뒷줄인 영화관"
          theaters={ALL_BACKMOST_THEATERS}
          positionLabel="맨 뒷줄"
        />
        <TheaterListBlock
          title="휠체어석이 모두 맨 앞줄인 영화관"
          theaters={ALL_FRONTMOST_THEATERS}
          positionLabel="맨 앞줄"
        />

        <Block>
          <BlockTitle>에디터 크루 코멘트</BlockTitle>
          <RuledList>
            <ThickRule />
            {EDITOR_COMMENTS.map((comment, index) => {
              const tag = EDITOR_COMMENT_TAG_STYLE[comment.tag];
              return (
                <React.Fragment key={comment.title}>
                  {index > 0 ? <ThinRule /> : null}
                  <ListItem>
                    <CommentHeader>
                      <ListItemTitle>{comment.title}</ListItemTitle>
                      <Tag style={{backgroundColor: tag.backgroundColor}}>
                        <TagText style={{color: tag.textColor}}>
                          {comment.tag}
                        </TagText>
                      </Tag>
                      <AuthorText>{comment.author}</AuthorText>
                    </CommentHeader>
                    <ListItemBody>{comment.text}</ListItemBody>
                  </ListItem>
                </React.Fragment>
              );
            })}
            <ThickRule />
          </RuledList>
        </Block>

        <StampWrapper pointerEvents="none">
          <StampIcon width={89} height={89} />
        </StampWrapper>
      </ReportCard>
    </Container>
  );
}

function TheaterListBlock({
  title,
  theaters,
  positionLabel,
}: {
  title: string;
  theaters: {name: string; screens: number}[];
  positionLabel: string;
}) {
  return (
    <Block>
      <BlockTitle>{title}</BlockTitle>
      <RuledList>
        <ThickRule />
        {theaters.map((theater, index) => (
          <React.Fragment key={theater.name}>
            {index > 0 ? <ThinRule /> : null}
            <ListItem>
              <ListItemTitle>{theater.name}</ListItemTitle>
              <ListItemBody>
                {`휠체어석이 있는 ${theater.screens}개관 모두 ${positionLabel}`}
              </ListItemBody>
            </ListItem>
          </React.Fragment>
        ))}
        <ThickRule />
      </RuledList>
    </Block>
  );
}

const Container = styled.View`
  background-color: ${color.cgvHeroBg};
  overflow: hidden;
  padding-bottom: 40px;
`;

const HeroImage = styled.Image`
  position: absolute;
  left: -38px;
  top: 0;
  width: 467px;
  height: 472px;
`;

const GradientWrapper = styled.View`
  position: absolute;
  left: 0;
  right: 0;
  top: 457px;
  height: 255px;
`;

const TitleBlock = styled.View`
  position: absolute;
  left: 0;
  right: 0;
  top: 47px;
  align-items: center;
  gap: 10px;
`;

const Eyebrow = styled.Text`
  font-family: ${font.pretendardMedium};
  font-size: 13px;
  line-height: 18px;
  letter-spacing: -0.26px;
  color: ${color.gray20v2};
  text-align: center;
`;

const HeroTitle = styled.Text`
  font-family: ${font.pretendardBold};
  font-size: 36px;
  line-height: 48px;
  color: ${color.white};
  text-align: center;
`;

const ReportCard = styled.View`
  margin-top: 394px;
  margin-horizontal: 20px;
  background-color: ${color.white};
  border-width: 2px;
  border-color: ${color.black};
  padding: 20px 16px 24px 16px;
  gap: 30px;
  overflow: hidden;
`;

const Head = styled.View`
  gap: 12px;
`;

const ReportTitle = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 20px;
  line-height: 28px;
  color: ${color.black};
`;

const ReportHeaderBox = styled.View`
  background-color: ${color.cgvReportHeaderBg};
  padding: 8px 12px;
  gap: 4px;
`;

const ReportHeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const ReportHeaderLabel = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;

const ReportHeaderValue = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 20px;
  color: ${color.gray90};
`;

const Block = styled.View`
  gap: 8px;
`;

const BlockTitle = styled.Text`
  font-family: ${font.pretendardBold};
  font-size: 14px;
  line-height: 20px;
  color: ${color.black};
`;

const BlockCaption = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;

const RuledList = styled.View``;

const TableHeadRow = styled.View`
  flex-direction: row;
  padding-bottom: 6px;
`;

const TableRow = styled.View`
  flex-direction: row;
  align-items: center;
  padding-vertical: 8px;
`;

const PositionCell = styled.View`
  width: 104px;
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const CountCell = styled.View`
  width: 56px;
`;

const RatioCell = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
`;

const TableHeadText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 11px;
  line-height: 16px;
  color: ${color.gray50};
`;

const Swatch = styled.View`
  width: 8px;
  height: 8px;
`;

const PositionText = styled.Text`
  font-family: ${font.pretendardMedium};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray90};
`;

const CellText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray70};
`;

const Bar = styled.View`
  height: 8px;
`;

const ThickRule = styled.View`
  height: 1px;
  background-color: ${color.black};
`;

const ThinRule = styled.View`
  height: 0.5px;
  background-color: ${color.cgvRuleThin};
`;

const ListItem = styled.View`
  padding-vertical: 12px;
  gap: 6px;
`;

const ListItemTitle = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 13px;
  line-height: 18px;
  color: ${color.gray90};
`;

const ListItemBody = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 13px;
  line-height: 20px;
  color: ${color.gray70};
`;

const CommentHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const Tag = styled.View`
  border-radius: 4px;
  padding: 2px 6px;
`;

const TagText = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 11px;
  line-height: 16px;
`;

const AuthorText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;

// Figma: 카드(350) 기준 left 247 → 오른쪽 여백 14 (테두리 2 안쪽이라 12).
const StampWrapper = styled.View`
  position: absolute;
  right: 12px;
  top: 7.5px;
`;
