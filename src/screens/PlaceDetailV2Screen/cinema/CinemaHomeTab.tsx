import Clipboard from '@react-native-clipboard/clipboard';
import React from 'react';
import {Linking, Platform} from 'react-native';
import styled from 'styled-components/native';

import TicketIcon from '@/assets/icon/ic_footer_cgv.svg';
import RouteFillIcon from '@/assets/icon/ic_route_fill.svg';
import StoreAddressIcon from '@/assets/icon/ic_store_address_fill.svg';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {
  CinemaAccessibilityDto,
  CinemaTabDto,
  Place,
} from '@/generated-sources/openapi';
import useNavigation from '@/navigation/useNavigation';
import ToastUtils from '@/utils/ToastUtils';

import {
  InfoRowsContainer,
  PhotoRow,
} from '../components/AccessibilityInfoComponents';
import CinemaInfoRow from './CinemaInfoRow';
import CinemaSectionHeader from './CinemaSectionHeader';
import {CINEMA_TAB_LABEL} from './cinemaTab';

// Figma 495:752 영화관 홈 탭 — 가게정보 + 파트별 요약 카드(535:1997).
export default function CinemaHomeTab({
  place,
  cinema,
  onPressDirections,
  onPressTab,
}: {
  place: Place;
  cinema: CinemaAccessibilityDto;
  onPressDirections: () => void;
  onPressTab: (tab: CinemaTabDto) => void;
}) {
  const navigation = useNavigation();

  const onCopy = () => {
    Clipboard.setString(place.address);
    ToastUtils.show('주소가 복사되었습니다.');
  };

  const {ticketingUrl} = cinema;
  const onOpenTicketing = async (url: string) => {
    if (Platform.OS === 'web') {
      await Linking.openURL(url);
      return;
    }
    navigation.navigate('Webview', {url, headerVariant: 'navigation'});
  };

  return (
    <Container>
      <PlaceInfoSection>
        <PlaceInfoTitle>가게정보</PlaceInfoTitle>
        <PlaceInfoContent>
          <PlaceInfoRow>
            <StoreAddressIcon width={20} height={20} color={color.gray30} />
            <AddressCopyWrapper>
              <AddressText>{place.address}</AddressText>
              <SccTouchableOpacity
                elementName="cinema_pdp_copy_address"
                onPress={onCopy}>
                <CopyText>복사</CopyText>
              </SccTouchableOpacity>
            </AddressCopyWrapper>
          </PlaceInfoRow>
          <PlaceInfoRow>
            <RouteFillIcon width={20} height={20} color={color.gray30} />
            <SccTouchableOpacity
              elementName="cinema_pdp_directions"
              onPress={onPressDirections}>
              <LinkText>길찾기</LinkText>
            </SccTouchableOpacity>
          </PlaceInfoRow>
          {ticketingUrl ? (
            <PlaceInfoRow>
              {/* TODO(cgv-asset): Figma 605:2354 icon/ticket 미추출(Figma API 한도) — 영화 아이콘으로 임시 표시 */}
              <TicketIcon width={20} height={20} color={color.gray30} />
              <SccTouchableOpacity
                elementName="cinema_pdp_ticketing"
                onPress={() => onOpenTicketing(ticketingUrl)}>
                <LinkText>CGV 예매하러 가기</LinkText>
              </SccTouchableOpacity>
            </PlaceInfoRow>
          ) : null}
        </PlaceInfoContent>
      </PlaceInfoSection>

      {cinema.tabSummaries.map(summary => {
        const label = CINEMA_TAB_LABEL[summary.tab];
        return (
          <React.Fragment key={summary.tab}>
            <ThickDivider />
            <SummarySection>
              <CinemaSectionHeader
                title={label}
                updatedDate={summary.updatedDate}
              />
              {summary.imageUrl ? (
                <PhotoRow images={[{imageUrl: summary.imageUrl}]} />
              ) : null}
              <InfoRowsContainer>
                {summary.rows.map((row, index) => (
                  <CinemaInfoRow
                    key={index}
                    label={row.label}
                    value={row.value}
                  />
                ))}
              </InfoRowsContainer>
              <MoreButton
                elementName="cinema_pdp_tab_summary_more"
                logParams={{tab: summary.tab}}
                onPress={() => onPressTab(summary.tab)}>
                <MoreButtonText>{`${label} 정보 더보기`}</MoreButtonText>
              </MoreButton>
            </SummarySection>
          </React.Fragment>
        );
      })}
    </Container>
  );
}

const Container = styled.View`
  background-color: ${color.white};
`;

// 가게정보 — PDP V2HomeTab 과 같은 치수.
const PlaceInfoSection = styled.View`
  padding: 20px;
  gap: 16px;
`;

const PlaceInfoTitle = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 16px;
  line-height: 24px;
  letter-spacing: -0.32px;
  color: ${color.black};
`;

const PlaceInfoContent = styled.View`
  gap: 10px;
`;

const PlaceInfoRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const AddressCopyWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
  flex-shrink: 1;
`;

const AddressText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${color.gray70};
  flex-shrink: 1;
`;

const CopyText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.24px;
  color: ${color.brand50};
`;

const LinkText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${color.gray70};
  text-decoration-line: underline;
`;

const ThickDivider = styled.View`
  height: 8px;
  background-color: ${color.gray5};
`;

const SummarySection = styled.View`
  padding: 20px;
  gap: 16px;
`;

const MoreButton = styled(SccTouchableOpacity)`
  height: 44px;
  border-radius: 8px;
  border-width: 1px;
  border-color: ${color.gray20};
  align-items: center;
  justify-content: center;
`;

const MoreButtonText = styled.Text`
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${color.gray80};
`;
