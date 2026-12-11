import React, {useState} from 'react';

import {ScreenLayout} from '@/components/ScreenLayout';
import {UserMobilityToolMapDto} from '@/constant/review';
import {LogParamsProvider} from '@/logging/LogParamsProvider';
import {usePlaceDetailV2Query} from '@/screens/PlaceDetailV2Screen/hooks/usePlaceDetailV2Query';
import {ScreenProps} from '@/navigation/Navigation.screens';

import {usePlaceDetailScreenName} from '@/hooks/useFeatureFlags';
import IndoorReviewView from './views/IndoorReviewView';
import ToiletReviewView from './views/ToiletReviewView';

export interface PlaceReviewFormScreenParams {
  placeId?: string;
}

export default function PlaceReviewFormScreen({
  route,
  navigation,
}: ScreenProps<'ReviewForm/Place'>) {
  const pdpScreen = usePlaceDetailScreenName();

  const placeId = route.params?.placeId;
  const {data} = usePlaceDetailV2Query(placeId);
  const [reviewType, setReviewType] = useState<'indoor' | 'toilet'>('indoor');
  const [mobilityTool, setMobilityTool] = useState<UserMobilityToolMapDto>();

  if (!placeId || typeof placeId !== 'string') {
    return null;
  }

  function gotoPlaceDetail() {
    const state = navigation.getState();
    const currentRouteIndex = state.index;
    const previousRoute =
      currentRouteIndex > 0 ? state.routes[currentRouteIndex - 1] : null;

    // 이전 화면이 PlaceDetailV2인 경우에만 goBack 사용
    if (navigation.canGoBack() && previousRoute?.name === 'PlaceDetailV2') {
      navigation.goBack();
      return;
    }

    // 이전 화면이 PlaceDetail이 아니거나 없는 경우 replace 사용
    navigation.replace(pdpScreen, {
      placeInfo: {
        placeId: data?.place?.id!,
      },
    });
  }

  function renderView() {
    switch (reviewType) {
      case 'indoor':
        return (
          <IndoorReviewView
            place={data?.place}
            gotoPlaceDetail={gotoPlaceDetail}
            setMobilityTool={setMobilityTool}
            setReviewTypeToToilet={() => setReviewType('toilet')}
          />
        );
      case 'toilet':
        return (
          <ToiletReviewView
            place={data?.place}
            gotoPlaceDetail={gotoPlaceDetail}
            mobilityTool={mobilityTool}
          />
        );
    }
  }

  return (
    <LogParamsProvider params={{placeId}}>
      <ScreenLayout
        safeAreaEdges={['bottom']}
        isHeaderVisible={true}
        className="bg-white">
        {renderView()}
      </ScreenLayout>
    </LogParamsProvider>
  );
}
