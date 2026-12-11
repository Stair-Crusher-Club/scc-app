import {useQuery} from '@tanstack/react-query';
import {useAtomValue} from 'jotai';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  Platform,
  Share,
  ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import styled from 'styled-components/native';

import IcX from '@/assets/icon/ic_x_black.svg';
import {currentLocationAtom} from '@/atoms/Location';
import BookmarkIcon from '@/assets/icon/ic_bookmark.svg';
import CheckColoredIcon from '@/assets/icon/ic_check_colored.svg';
import ShareIcon from '@/assets/icon/ic_share_web.svg';
import MapBookmarkIcon from '@/assets/icon/ic_v2_bookmark.svg';
import MapBookmarkOnIcon from '@/assets/icon/ic_v2_bookmark_on.svg';
import {ScreenLayout} from '@/components/ScreenLayout';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import ItemMapView, {ItemMapViewHandle} from '@/components/maps/ItemMapView';
import {MapCardLayout} from '@/components/maps/ItemMapList';
import {MarkerItem, toPlaceMarkerItem} from '@/components/maps/MarkerItem';
import FloatingViewModeButton from '@/components/placeList/FloatingViewModeButton';
import ListMapHeader from '@/components/placeList/ListMapHeader';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListItem} from '@/generated-sources/openapi';
import useAppComponents from '@/hooks/useAppComponents';
import {usePlaceDetailScreenName} from '@/hooks/useFeatureFlags';
import {useSavePlaceList} from '@/hooks/useSavePlaceList';
import {LogParamsProvider} from '@/logging/LogParamsProvider';
import {ScreenProps} from '@/navigation/Navigation.screens';
import {CINEMA_SEAT_POSITION_ORDER} from '@/screens/PlaceDetailV2Screen/cinema/cinemaSeatPosition';
import ConquerorsFoldingBox from '@/screens/PlaceListDetailScreen/components/ConquerorsFoldingBox';
import SearchItemCard from '@/screens/SearchScreen/components/SearchItemCard';
import SearchLoading from '@/screens/SearchScreen/components/SearchLoading';
import ToastUtils from '@/utils/ToastUtils';
import {useCheckAuth} from '@/utils/checkAuth';

import {
  applyCgvConquestFilter,
  CgvConquestFilter,
  EMPTY_CGV_CONQUEST_FILTER,
  listDistricts,
} from './cgvConquestFilter';
import {CONQUEROR_NICKNAMES} from './cgvConquestConstants';
import CgvCinemaCard from './components/CgvCinemaCard';
import CgvConquestReport from './components/CgvConquestReport';
import CgvFilterChips from './components/CgvFilterChips';

type PlaceMarkerItem = MarkerItem & PlaceListItem;

type ViewMode = 'map' | 'list';

export interface CgvConquestScreenParams {
  /** 서울 CGV 정복 완료 극장 공개 저장리스트. dev/prod id 가 달라 배너 링크(cgv-conquest?placeListId=)로 받는다. */
  placeListId?: string;
}

type ListSection =
  | {type: 'header'; key: string}
  | {type: 'filter'; key: string}
  | {type: 'count'; key: string}
  | {type: 'place'; key: string; data: PlaceMarkerItem; index: number};

const TITLE = '서울 CGV 접근성 정보 총정리';

// spec R4 / Figma 541:3 — 일회성 전용 화면(저장리스트 화면 재사용 일반화 X).
export default function CgvConquestScreen({
  route,
  navigation,
}: ScreenProps<'CgvConquest'>) {
  // 배너 링크에 id 가 빠진 채 열리면 API 를 부르지 않고 안내만 띄운다.
  const placeListId = route.params?.placeListId ?? '';
  const {api} = useAppComponents();
  const insets = useSafeAreaInsets();
  const checkAuth = useCheckAuth();
  const pdpScreen = usePlaceDetailScreenName();
  const currentLocation = useAtomValue(currentLocationAtom);
  const mapRef = useRef<ItemMapViewHandle<PlaceMarkerItem>>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filter, setFilter] = useState<CgvConquestFilter>(
    EMPTY_CGV_CONQUEST_FILTER,
  );
  const toggleSave = useSavePlaceList();

  // 'PlaceListDetail' prefix: useSavePlaceList 가 이 prefix 캐시의 isSaved 를 즉시 뒤집고 invalidate 한다.
  const {data, isLoading, isError, error} = useQuery({
    queryKey: ['PlaceListDetail', placeListId, 'CgvConquest'],
    queryFn: async () => (await api.getPlaceList({placeListId})).data,
    enabled: placeListId !== '',
    placeholderData: previousData => previousData,
  });

  useEffect(() => {
    if (isError) {
      ToastUtils.showOnApiError(error);
    }
  }, [isError, error]);

  // 위치 갱신마다 목록·지도 fit 이 다시 돌지 않게, 가까운순일 때만 위치에 의존한다.
  const sortLocation = filter.sortByDistance ? currentLocation : null;
  const items = useMemo(
    () => data?.places?.map(toPlaceMarkerItem) ?? [],
    [data?.places],
  );
  const filteredItems = useMemo(
    () => applyCgvConquestFilter(items, filter, sortLocation),
    [items, filter, sortLocation],
  );
  const seatPositions = useMemo(
    () =>
      CINEMA_SEAT_POSITION_ORDER.filter(position =>
        items.some(item =>
          item.specialAccessibility?.cinemaData?.seatPositions.includes(
            position,
          ),
        ),
      ),
    [items],
  );

  const districts = useMemo(() => listDistricts(items), [items]);

  // 지도 모드 진입·필터 변경 때 보이는 극장에 맞춘다.
  useEffect(() => {
    if (viewMode !== 'map' || filteredItems.length === 0) {
      return;
    }
    const timer = setTimeout(
      () => mapRef.current?.fitToItems(filteredItems, 60),
      300,
    );
    return () => clearTimeout(timer);
  }, [viewMode, filteredItems]);

  const isSaved = data?.placeList?.isSaved ?? false;

  const handleItemPress = useCallback(
    (item: PlaceListItem) => {
      navigation.navigate(pdpScreen, {
        placeInfo: {placeId: item.place.id},
        specialAccessibility: item.specialAccessibility,
      });
    },
    [navigation, pdpScreen],
  );

  const handleToggleSave = useCallback(() => {
    checkAuth(() => toggleSave({isSaved, placeListId}));
  }, [checkAuth, toggleSave, isSaved, placeListId]);

  const handleShare = useCallback(async () => {
    try {
      // ponytail: 저장리스트 공유 링크 재사용(리스트 상세로 열린다). 전용 트래킹링크가 생기면 교체.
      const url = `https://link.staircrusher.club/7o6ck7?placeListId=${encodeURIComponent(placeListId)}`;
      await Share.share({
        message: `[${TITLE}] 계단뿌셔클럽 앱에서 확인해보세요!\n${url}`,
      });
    } catch {
      // ignore
    }
  }, [placeListId]);

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => (prev === 'map' ? 'list' : 'map'));
  }, []);

  const listData: ListSection[] = useMemo(
    () => [
      {type: 'header', key: 'header'},
      {type: 'filter', key: 'filter'},
      {type: 'count', key: 'count'},
      ...filteredItems.map((item, index) => ({
        type: 'place' as const,
        key: item.place.id,
        data: item,
        index,
      })),
    ],
    [filteredItems],
  );

  const renderListItem = ({item}: ListRenderItemInfo<ListSection>) => {
    switch (item.type) {
      case 'header':
        return (
          <>
            <CgvConquestReport />
            <ConquerorsFoldingBox
              conquerors={{nicknames: CONQUEROR_NICKNAMES}}
              isCgvConquest
            />
            <SaveShareContainer>
              <SaveButton
                elementName="cgv_conquest_save_button"
                activeOpacity={0.8}
                onPress={handleToggleSave}
                $isSaved={isSaved}>
                {isSaved ? (
                  <CheckColoredIcon width={20} height={20} />
                ) : (
                  <BookmarkIcon viewBox="-2 -1 20 20" color={color.white} />
                )}
                <SaveButtonText $isSaved={isSaved}>
                  {isSaved ? '리스트 저장됨' : '리스트 저장하기'}
                </SaveButtonText>
              </SaveButton>
              <ShareButton
                elementName="cgv_conquest_share_button"
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="공유하기"
                onPress={handleShare}>
                <ShareIcon width={24} height={24} color={color.gray80v2} />
              </ShareButton>
            </SaveShareContainer>
          </>
        );
      case 'filter':
        return (
          <CgvFilterChips
            filter={filter}
            onChange={setFilter}
            seatPositions={seatPositions}
            districts={districts}
          />
        );
      case 'count':
        return <CountText>{`전체 ${filteredItems.length}`}</CountText>;
      case 'place':
        return (
          <CardWrapper $isFirst={item.index === 0}>
            <CgvCinemaCard
              item={item.data}
              onPress={() => handleItemPress(item.data)}
            />
          </CardWrapper>
        );
      default:
        return item satisfies never;
    }
  };

  const MapItemCard = useCallback(
    (props: {item: PlaceMarkerItem; onPress?: () => void}) => (
      <SearchItemCard
        item={props.item}
        isHeightFlex
        hideActions
        hideScoreIcon
        hidePlaceTags
        onPress={props.onPress ?? (() => handleItemPress(props.item))}
      />
    ),
    [handleItemPress],
  );

  return (
    <LogParamsProvider params={{place_list_id: placeListId}}>
      <Layout isHeaderVisible={false} safeAreaEdges={['top']}>
        <ListMapHeader
          viewMode={viewMode}
          title={TITLE}
          onToggleViewMode={toggleViewMode}
          onClose={() => navigation.goBack()}
          toggleElementName={
            viewMode === 'list'
              ? 'cgv_conquest_map_toggle'
              : 'cgv_conquest_list_toggle'
          }
          closeElementName="cgv_conquest_close"
          // Figma 541:3 "icon / close": 24 박스에 14 X(5→19), 선 1.5.
          closeIcon={IcX}
          closeIconSize={24}
        />
        {placeListId === '' ? (
          <ErrorContainer>
            <ErrorText>잘못된 링크입니다.</ErrorText>
          </ErrorContainer>
        ) : isLoading ? (
          <SearchLoading />
        ) : isError ? (
          <ErrorContainer>
            <ErrorText>리스트를 불러올 수 없습니다.</ErrorText>
          </ErrorContainer>
        ) : (
          <ContentContainer>
            {viewMode === 'map' ? (
              <CgvFilterChips
                variant="map"
                filter={filter}
                onChange={setFilter}
                seatPositions={seatPositions}
                districts={districts}
              />
            ) : null}
            <MapArea>
              {/* 지도는 뒤에 깔아 두고 모드 전환 시 재생성하지 않는다(저장리스트 화면과 같은 방식). */}
              {/* 목록 모드에선 지도·카드 캐러셀을 접근성 트리에서 뺀다(aria-hidden → Android
                  no-hide-descendants / iOS elementsHidden / 웹 aria-hidden). 웹은 opacity 0 이어도 텍스트가
                  찾기(Ctrl+F)에 걸려 visibility:hidden 을 더한다 — 레이아웃 크기는 유지돼 지도 상태가 남는다. */}
              <MapAbsoluteContainer
                style={viewMode === 'list' ? HIDDEN_MAP_STYLE : undefined}
                aria-hidden={viewMode === 'list'}
                pointerEvents={viewMode === 'list' ? 'none' : 'auto'}>
                <ItemMapView
                  ref={mapRef}
                  items={filteredItems}
                  ItemCard={MapItemCard}
                  isRefreshVisible={false}
                  onRefresh={() => {}}
                  onCameraIdle={() => {}}
                  // Figma 477:7677: 카드 바닥 24(safe area 포함), 카드 321·간격 8, 오른쪽 버튼 여백 12.
                  myLocationBottomOffset={Math.max(
                    MAP_CARD_BOTTOM - insets.bottom,
                    0,
                  )}
                  cardLayout={MAP_CARD_LAYOUT}
                  floatingButtonRightMargin={12}
                />
              </MapAbsoluteContainer>
              {viewMode === 'list' ? (
                <ListOverlay>
                  <FlatList
                    data={listData}
                    keyExtractor={item => item.key}
                    stickyHeaderIndices={[1]}
                    contentContainerStyle={{paddingBottom: 100}}
                    renderItem={renderListItem}
                  />
                  <FloatingViewModeButton
                    viewMode="list"
                    elementName="cgv_conquest_floating_map"
                    onPress={toggleViewMode}
                    style={{bottom: insets.bottom + 24}}
                  />
                </ListOverlay>
              ) : (
                <>
                  <MapSideButtons>
                    <MapRoundButton
                      elementName="cgv_conquest_map_save_button"
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isSaved ? '리스트 저장됨' : '리스트 저장하기'
                      }
                      onPress={handleToggleSave}>
                      {isSaved ? (
                        <MapBookmarkOnIcon
                          width={24}
                          height={24}
                          color={color.brandColor}
                        />
                      ) : (
                        <MapBookmarkIcon
                          width={24}
                          height={24}
                          color={color.gray90v2}
                        />
                      )}
                    </MapRoundButton>
                    <MapRoundButton
                      elementName="cgv_conquest_map_share_button"
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel="공유하기"
                      onPress={handleShare}>
                      <ShareIcon
                        width={24}
                        height={24}
                        color={color.gray90v2}
                      />
                    </MapRoundButton>
                  </MapSideButtons>
                  <FloatingViewModeButton
                    viewMode="map"
                    elementName="cgv_conquest_floating_list"
                    onPress={toggleViewMode}
                    // 현위치 버튼과 같은 줄 — 카드 위 12.
                    style={{
                      bottom:
                        Math.max(insets.bottom, MAP_CARD_BOTTOM) +
                        (filteredItems.length > 0
                          ? MAP_CARD_LAYOUT.height + 12
                          : 20),
                    }}
                  />
                </>
              )}
            </MapArea>
          </ContentContainer>
        )}
      </Layout>
    </LogParamsProvider>
  );
}

// Figma 477:7677 지도 카드(592:2472): 321×170, 간격 8, 화면 바닥에서 24.
// 밴드 높이 = 카드 높이라 현위치·목록보기 버튼이 카드 바로 위 12 에 온다.
// height = 가장 높은 카드(휠체어석 위치 칩 있음) 기준. 카드는 밴드 바닥 정렬이라 이보다 작으면 위가 잘린다.
// 칩 행 16+패딩 4 + 칩~이름 8 = +28 (Figma 677:2321, 칩 없던 시절 170).
const MAP_CARD_LAYOUT: MapCardLayout = {itemSize: 321 + 8, gap: 8, height: 198};
const MAP_CARD_BOTTOM = 24;

const Layout = styled(ScreenLayout)`
  background-color: ${color.white};
`;

const ContentContainer = styled.View`
  flex: 1;
`;

const MapArea = styled.View`
  flex: 1;
`;

// Figma 477:7729: 지도 오른쪽 위 저장·공유 40 원형 버튼(칩 행 아래 16, 오른쪽 12, 간격 8).
const MapSideButtons = styled.View`
  position: absolute;
  top: 16px;
  right: 12px;
  gap: 8px;
  z-index: 20;
`;

const MapRoundButton = styled(SccTouchableOpacity)`
  width: 40px;
  height: 40px;
  border-radius: 20px;
  align-items: center;
  justify-content: center;
  background-color: ${color.white};
  shadow-color: #000;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.15;
  shadow-radius: 5px;
  elevation: 4;
`;

const HIDDEN_MAP_STYLE: ViewStyle =
  Platform.OS === 'web'
    ? // ViewStyle 에 visibility 가 없지만 react-native-web 은 CSS 로 그대로 낸다.
      ({opacity: 0, visibility: 'hidden'} as ViewStyle)
    : {opacity: 0};

const MapAbsoluteContainer = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
`;

const ListOverlay = styled.View`
  flex: 1;
  background-color: ${color.white};
`;

const SaveShareContainer = styled.View`
  flex-direction: row;
  gap: 8px;
  padding: 16px 20px 20px 20px;
  background-color: ${color.white};
`;

const SaveButton = styled(SccTouchableOpacity)<{$isSaved: boolean}>`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: 44px;
  border-radius: 8px;
  background-color: ${({$isSaved}) => ($isSaved ? '#D6EBFF' : color.brand40)};
  padding: 12px 28px 12px 24px;
  gap: 4px;
`;

const SaveButtonText = styled.Text<{$isSaved: boolean}>`
  font-family: ${font.pretendardMedium};
  font-size: 15px;
  line-height: 22px;
  letter-spacing: -0.3px;
  color: ${({$isSaved}) => ($isSaved ? color.black : color.white)};
`;

const ShareButton = styled(SccTouchableOpacity)`
  width: 44px;
  height: 44px;
  border-radius: 8px;
  border-width: 1px;
  border-color: ${color.gray20v2};
  background-color: ${color.white};
  align-items: center;
  justify-content: center;
`;

const CountText = styled.Text`
  padding: 20px 20px 0 20px;
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${color.gray60v2};
`;

const CardWrapper = styled.View<{$isFirst: boolean}>`
  margin-horizontal: 20px;
  padding-vertical: 20px;
  border-top-width: ${({$isFirst}) => ($isFirst ? '0' : '1px')};
  border-top-color: ${color.blue5};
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
