import React, {useEffect, useState} from 'react';
import {FlatList, View} from 'react-native';
import styled from 'styled-components/native';

import CloseIcon from '@/assets/icon/close.svg';
import {ScreenLayout} from '@/components/ScreenLayout';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {useChallengeConquestComplete} from '@/hooks/useChallengeConquestComplete';
import {LogParamsProvider} from '@/logging/LogParamsProvider';
import {ScreenProps} from '@/navigation/Navigation.screens';
import SearchLoading from '@/screens/SearchScreen/components/SearchLoading';
import ToastUtils from '@/utils/ToastUtils';

import ConquerorNicknamesBottomSheet from './components/ConquerorNicknamesBottomSheet';
import ConquestBanner from './components/ConquestBanner';
import ConquestPlaceListCard from './components/ConquestPlaceListCard';

export interface ChallengeConquestCompleteScreenParams {
  challengeId: string;
}

// Figma 283:6322 — 챌린지 정복 완료 → 권역(저장리스트) 카드 화면.
export default function ChallengeConquestCompleteScreen({
  route,
  navigation,
}: ScreenProps<'ChallengeConquestComplete'>) {
  const {challengeId} = route.params;
  const {data, isLoading, isError, error} =
    useChallengeConquestComplete(challengeId);
  useEffect(() => {
    if (isError) {
      ToastUtils.showOnApiError(error);
    }
  }, [isError, error]);
  const [isNicknameSheetVisible, setIsNicknameSheetVisible] = useState(false);

  const displayName = data?.challengeDisplayName ?? '';
  const nicknames = data?.participantNicknames ?? [];
  const cards = data?.cards ?? [];

  return (
    <LogParamsProvider params={{challenge_id: challengeId}}>
      <ScreenLayout isHeaderVisible={false} safeAreaEdges={['top']}>
        <AppBar>
          <AppBarTitle numberOfLines={1}>
            {data ? `${displayName} 정복 완료` : ''}
          </AppBarTitle>
          <SccTouchableOpacity
            elementName="challenge_conquest_complete_close"
            accessibilityRole="button"
            accessibilityLabel="닫기"
            activeOpacity={0.8}
            hitSlop={14}
            onPress={() => navigation.goBack()}>
            <CloseIcon width={24} height={24} color={color.gray90v2} />
          </SccTouchableOpacity>
        </AppBar>
        {isLoading ? (
          <SearchLoading />
        ) : isError || !data ? (
          <ErrorContainer>
            <ErrorText>불러올 수 없습니다.</ErrorText>
          </ErrorContainer>
        ) : (
          <FlatList
            data={cards}
            keyExtractor={item => item.placeList.id}
            numColumns={2}
            columnWrapperStyle={{gap: 16, paddingHorizontal: 20}}
            contentContainerStyle={{paddingBottom: 40}}
            ItemSeparatorComponent={RowSeparator}
            ListHeaderComponent={
              <View>
                {data.bannerImageUrl ? (
                  <ConquestBanner
                    imageUrl={data.bannerImageUrl}
                    displayName={displayName}
                    participantCount={nicknames.length}
                    onPress={() => setIsNicknameSheetVisible(true)}
                  />
                ) : null}
                <CountRow $hasBanner={!!data.bannerImageUrl}>
                  <TotalLabel>
                    전체<TotalCount>{cards.length}</TotalCount>
                  </TotalLabel>
                </CountRow>
              </View>
            }
            renderItem={({item}) => (
              <ConquestPlaceListCard
                card={item}
                onPress={() =>
                  navigation.navigate('PlaceListDetail', {
                    placeListId: item.placeList.id,
                  })
                }
              />
            )}
          />
        )}
        <ConquerorNicknamesBottomSheet
          isVisible={isNicknameSheetVisible}
          nicknames={nicknames}
          onClose={() => setIsNicknameSheetVisible(false)}
        />
      </ScreenLayout>
    </LogParamsProvider>
  );
}

// Figma 283:6322 — 앱바 50(pad 14/20) + 1px 구분선.
const AppBar = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 14px 20px;
  gap: 12px;
  border-bottom-width: 1px;
  border-bottom-color: ${color.gray15v2};
`;

const AppBarTitle = styled.Text`
  flex: 1;
  font-size: 18px;
  font-family: ${font.pretendardSemibold};
  line-height: 21.5px;
  color: ${color.black};
`;

// 배너 위 16, 배너→라벨 16, 라벨→그리드 16.
// Figma 420:8548: 배너는 앱바 바로 아래 전폭(y94 h120), `전체N` 은 배너 끝에서 24(y238), 그리드는 그 아래 16.
// 배너가 없으면 앱바 아래 16.
const CountRow = styled.View<{$hasBanner: boolean}>`
  padding: ${({$hasBanner}) => ($hasBanner ? 24 : 16)}px 20px 16px 20px;
`;

const TotalLabel = styled.Text`
  font-size: 16px;
  font-family: ${font.pretendardRegular};
  line-height: 19.1px;
  color: ${color.gray50v2};
`;

// 그리드 행 간격 24.
const RowSeparator = styled.View`
  height: 24px;
`;

const TotalCount = styled.Text`
  font-family: ${font.pretendardBold};
  color: ${color.gray80v2};
`;

const ErrorContainer = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

const ErrorText = styled.Text`
  font-size: 14px;
  font-family: ${font.pretendardMedium};
  color: ${color.gray50};
`;
