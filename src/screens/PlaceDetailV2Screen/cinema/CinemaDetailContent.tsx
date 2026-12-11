import React, {useEffect, useRef, useState} from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from 'react-native';
import styled from 'styled-components/native';

import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {CinemaTabDto, Place} from '@/generated-sources/openapi';
import ToastUtils from '@/utils/ToastUtils';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

import V2TabBar from '../components/V2TabBar';
import CinemaCrusherList from './CinemaCrusherList';
import CinemaHomeTab from './CinemaHomeTab';
import CinemaScreenSeats from './CinemaScreenSeats';
import CinemaSection from './CinemaSection';
import CinemaTopSection from './CinemaTopSection';
import {CINEMA_DETAIL_TABS, CinemaDetailTab} from './cinemaTab';
import {useCinemaAccessibility} from './useCinemaAccessibility';

// spec R5 — 영화관 전용 본문(상단 요약·히어로 → sticky 탭바 → 탭별 본문). 헤더·하단바는 PDP 것을 그대로 쓴다.
export default function CinemaDetailContent({
  place,
  onPressDirections,
  onScroll,
  onNameLayout,
}: {
  place: Place;
  onPressDirections: () => void;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onNameLayout?: (e: LayoutChangeEvent) => void;
}) {
  const {data: cinema, isError, error} = useCinemaAccessibility(place.id);
  const [currentTab, setCurrentTab] = useState<CinemaDetailTab>('home');
  const scrollViewRef = useRef<ScrollView>(null);
  const tabBarYRef = useRef(0);
  const currentScrollYRef = useRef(0);
  useEffect(() => {
    if (isError) {
      ToastUtils.showOnApiError(error);
    }
  }, [isError, error]);

  if (isError) {
    return (
      <ErrorText>
        {keepWordsTogether('영화관 정보를 불러올 수 없습니다.')}
      </ErrorText>
    );
  }
  if (!cinema) {
    return null;
  }

  // 탭바가 이미 붙어 있으면(스크롤이 탭바 아래) 탭 상단으로, 아니면 '더보기'처럼 위에서 눌렀을 때 탭바로 올린다.
  const changeTab = (tab: CinemaDetailTab, scrollToTabBar: boolean) => {
    setCurrentTab(tab);
    if (scrollToTabBar || currentScrollYRef.current > tabBarYRef.current) {
      requestAnimationFrame(() =>
        scrollViewRef.current?.scrollTo({
          y: tabBarYRef.current,
          animated: scrollToTabBar,
        }),
      );
    }
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <CinemaHomeTab
            place={place}
            cinema={cinema}
            onPressDirections={onPressDirections}
            onPressTab={(tab: CinemaTabDto) => changeTab(tab, true)}
          />
        );
      case 'crusher':
        return <CinemaCrusherList crushers={cinema.crushers} />;
      case 'ARRIVAL':
      case 'TICKETING':
      case 'SCREEN':
      case 'RESTROOM':
        return (
          <Sections>
            {cinema.sections
              .filter(section => section.tab === currentTab)
              .map((section, index) => (
                <CinemaSection
                  key={`${section.title}-${index}`}
                  section={section}
                />
              ))}
            {currentTab === 'SCREEN' ? (
              <CinemaScreenSeats screens={cinema.screens} />
            ) : null}
          </Sections>
        );
      default:
        return currentTab satisfies never;
    }
  };

  return (
    <ScrollView
      ref={scrollViewRef}
      style={{flex: 1}}
      scrollEventThrottle={16}
      onScroll={e => {
        currentScrollYRef.current = e.nativeEvent.contentOffset.y;
        onScroll?.(e);
      }}
      stickyHeaderIndices={[1]}>
      <CinemaTopSection
        placeName={place.name}
        cinema={cinema}
        onNameLayout={onNameLayout}
      />
      <View
        onLayout={e => {
          tabBarYRef.current = e.nativeEvent.layout.y;
        }}>
        <V2TabBar
          items={CINEMA_DETAIL_TABS}
          current={currentTab}
          onChange={tab => changeTab(tab, false)}
        />
      </View>
      <TabContent>{renderTabContent()}</TabContent>
      {/* 하단 바(V2BottomBar)에 가려지는 영역 — PDP 와 같은 110 */}
      <BottomPadding />
    </ScrollView>
  );
}

const TabContent = styled.View`
  min-height: 400px;
  background-color: ${color.white};
`;

const Sections = styled.View`
  padding: 20px 20px 40px 20px;
  gap: 40px;
`;

const BottomPadding = styled.View`
  height: 110px;
`;

const ErrorText = styled.Text`
  flex: 1;
  padding: 40px 20px;
  text-align: center;
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  color: ${color.gray50};
`;
