import React, {useEffect, useState} from 'react';
import {FlatList} from 'react-native';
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
  const placeLists = data?.placeLists ?? [];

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
            <CloseIcon width={20} height={20} color={color.black} />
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
            data={placeLists}
            keyExtractor={item => item.id}
            numColumns={2}
            columnWrapperStyle={{gap: 16, paddingHorizontal: 20}}
            contentContainerStyle={{gap: 24, paddingBottom: 40}}
            ListHeaderComponent={
              <Header>
                <ConquestBanner
                  displayName={displayName}
                  participantCount={nicknames.length}
                  onPress={() => setIsNicknameSheetVisible(true)}
                />
                <TotalLabel>
                  전체<TotalCount>{placeLists.length}</TotalCount>
                </TotalLabel>
              </Header>
            }
            renderItem={({item}) => (
              <ConquestPlaceListCard
                placeList={item}
                onPress={() =>
                  navigation.navigate('PlaceListDetail', {placeListId: item.id})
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

const AppBar = styled.View`
  flex-direction: row;
  align-items: center;
  height: 52px;
  padding-horizontal: 20px;
  gap: 12px;
  border-bottom-width: 1px;
  border-bottom-color: ${color.gray15v2};
`;

const AppBarTitle = styled.Text`
  flex: 1;
  font-size: 18px;
  font-family: ${font.pretendardSemibold};
  line-height: 26px;
  letter-spacing: -0.36px;
  color: ${color.gray90v2};
`;

const Header = styled.View`
  padding: 16px 20px 0 20px;
  gap: 16px;
`;

const TotalLabel = styled.Text`
  font-size: 15px;
  font-family: ${font.pretendardRegular};
  line-height: 22px;
  letter-spacing: -0.3px;
  color: ${color.gray50v2};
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
