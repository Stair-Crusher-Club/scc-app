import React from 'react';

import {ScreenLayout} from '@/components/ScreenLayout';
import {color} from '@/constant/color';
import {LogParamsProvider} from '@/logging/LogParamsProvider';
import {usePlaceDetailV2Query} from '@/screens/PlaceDetailV2Screen/hooks/usePlaceDetailV2Query';
import {ScreenProps} from '@/navigation/Navigation.screens';

import {usePlaceDetailScreenName} from '@/hooks/useFeatureFlags';
import ToiletReviewView from '../PlaceReviewFormScreen/views/ToiletReviewView';

export interface ToiletReviewFormScreenParams {
  placeId?: string;
}

export default function ToiletReviewFormScreen({
  route,
  navigation,
}: ScreenProps<'ReviewForm/Toilet'>) {
  const pdpScreen = usePlaceDetailScreenName();

  const placeId = route.params?.placeId;
  const {data} = usePlaceDetailV2Query(placeId);

  function gotoPlaceDetail() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.replace(pdpScreen, {
      placeInfo: {
        placeId: data?.place?.id!,
      },
    });
  }

  return (
    <LogParamsProvider params={{placeId}}>
      <ScreenLayout
        isHeaderVisible={true}
        style={{backgroundColor: color.white}}>
        <ToiletReviewView
          place={data?.place}
          gotoPlaceDetail={gotoPlaceDetail}
        />
      </ScreenLayout>
    </LogParamsProvider>
  );
}
