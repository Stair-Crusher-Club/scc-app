import {useQuery} from '@tanstack/react-query';
import {useAtom} from 'jotai';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {FlatList, Image, ListRenderItemInfo, Share} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import styled from 'styled-components/native';

import {useMe} from '@/atoms/Auth';
import BookmarkIcon from '@/assets/icon/ic_bookmark.svg';
import BookmarkOnIcon from '@/assets/icon/ic_bookmark_on.svg';
import CheckColoredIcon from '@/assets/icon/ic_check_colored.svg';
import ShareIcon from '@/assets/icon/ic_share_web.svg';
import StoreAddressFillIcon from '@/assets/icon/ic_store_address_fill.svg';
import {BadgeShell, BadgeText} from '@/components/BadgeShell';
import MissionCompletedOverlay from '@/components/MissionCompletedOverlay';
import PlaceListNameChip from '@/components/PlaceListNameChip';
import {ScreenLayout} from '@/components/ScreenLayout';
import SccRemoteImage from '@/components/SccRemoteImage';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import ItemMapView, {ItemMapViewHandle} from '@/components/maps/ItemMapView';
import {MarkerItem, toPlaceMarkerItem} from '@/components/maps/MarkerItem';
import FilterBar from '@/components/placeList/FilterBar';
import FloatingViewModeButton from '@/components/placeList/FloatingViewModeButton';
import ListMapHeader from '@/components/placeList/ListMapHeader';
import PlaceListFilterModal from '@/components/placeList/PlaceListFilterModal';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {
  PlaceListItem,
  SearchPlaceSortDto,
  TutorialMissionTypeDto,
} from '@/generated-sources/openapi';
import useAppComponents from '@/hooks/useAppComponents';
import {useSavePlaceList} from '@/hooks/useSavePlaceList';
import {
  useCompleteUserTutorialMission,
  useUserTutorialProgress,
} from '@/hooks/useUserTutorialProgress';
import {ScreenProps} from '@/navigation/Navigation.screens';
import {THEME_LABEL_BY_VALUE} from '@/screens/InterestedRegionAndThemesFormScreen/constants';
import SearchItemCard from '@/screens/SearchScreen/components/SearchItemCard';
import SearchLoading from '@/screens/SearchScreen/components/SearchLoading';
import {LogParamsProvider} from '@/logging/LogParamsProvider';
import {usePlaceDetailScreenName} from '@/hooks/useFeatureFlags';
import {useCheckAuth} from '@/utils/checkAuth';
import GeolocationUtils from '@/utils/GeolocationUtils';

import {placeListFilterAtom, placeListFilterModalStateAtom} from './atoms';
import ConquerorsFoldingBox from './components/ConquerorsFoldingBox';
import DistrictFilterChips from './components/DistrictFilterChips';
import {isAddressInDistrict} from './districtFilter';

const sccProfileAvatarImage = require('@/assets/img/img_scc_profile_avatar.png');

type PlaceMarkerItem = MarkerItem & PlaceListItem;

type ViewMode = 'map' | 'list';

export interface PlaceListDetailScreenParams {
  placeListId: string;
  /**
   * 튜토리얼 미션 2 (SAVE_PLACE_LIST) 진입 컨텍스트.
   * true 일 때만 저장 직후 useCompleteUserTutorialMission 으로 미션을 완료하고
   * 미션 완료 팝업을 띄운 뒤 TutorialMissionScreen 으로 popTo 한다.
   * 일반 진입 (홈에서 PublicPlaceLists 직접 진입 등) 에서는 미션이 완료되지 않는다.
   */
  fromTutorial?: boolean;
  /** 초기 뷰 모드. 미지정 시 'list'. */
  initialViewMode?: ViewMode;
}

type ListSection =
  | {type: 'header'; key: string}
  | {type: 'filter'; key: string}
  | {type: 'place'; key: string; data: PlaceMarkerItem};

const PlaceListDetailScreen = ({
  route,
  navigation,
}: ScreenProps<'PlaceListDetail'>) => {
  const {
    placeListId,
    fromTutorial = false,
    initialViewMode = 'list',
  } = route.params;
  const {api} = useAppComponents();
  const {userInfo} = useMe();
  const mapRef = useRef<ItemMapViewHandle<PlaceMarkerItem>>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const pdpScreen = usePlaceDetailScreenName();
  const checkAuth = useCheckAuth();
  const insets = useSafeAreaInsets();
  const [filters, setFilters] = useAtom(placeListFilterAtom);
  const [, setFilterModalState] = useAtom(placeListFilterModalStateAtom);

  // SAVE_PLACE_LIST 미션이 "아직 미완료" 상태일 때만 저장 액션이 미션 완료 트리거가 된다.
  // 기존엔 currentMissionType 으로 판단했는데, 미션 완료 후에도 useSavePlaceList 가
  // USER_TUTORIAL_PROGRESS 캐시를 invalidate 하지 않아서 currentMissionType 이 SavePlaceList
  // 로 stuck 되는 상황이 있었음 → 사용자가 같은 화면에서 저장 해제 → 다시 저장 시 완료 팝업이
  // 또 떴다. mission.completedAt 으로 판단하면 서버가 한 번 set 한 시점부터 영원히 true 이므로
  // 재노출이 원천 차단된다.
  const {data: tutorialProgress} = useUserTutorialProgress();
  const isSavePlaceListMissionCompleted =
    tutorialProgress?.missions.find(
      m => m.missionType === TutorialMissionTypeDto.SavePlaceList,
    )?.completedAt != null;
  // 현재 세션에서 이미 한 번 팝업을 보여줬으면 같은 진입 동안 다시 띄우지 않는다.
  const hasShownSaveMissionCompletedRef = useRef<boolean>(false);
  const [showSaveMissionCompleted, setShowSaveMissionCompleted] =
    useState(false);

  const completeMission = useCompleteUserTutorialMission();

  const toggleSave = useSavePlaceList({
    onSuccess: ({isSaved: prevIsSaved, placeListId: savedPlaceListId}) => {
      // 저장 → unsave 가 아니라 저장 액션일 때만 미션 완료 후보.
      if (prevIsSaved) {
        return;
      }
      // 튜토리얼 화면 (TutorialMissionSavePlaceList) 을 거쳐 들어온 경우에만
      // 미션 완료를 트리거. 일반 진입에서는 X.
      if (!fromTutorial) {
        return;
      }
      // 이미 완료된 미션이면 재발생 X. 같은 진입 안에서 두 번 띄우지도 않는다.
      if (isSavePlaceListMissionCompleted) {
        return;
      }
      if (hasShownSaveMissionCompletedRef.current) {
        return;
      }
      hasShownSaveMissionCompletedRef.current = true;
      completeMission.mutate(
        {
          missionType: TutorialMissionTypeDto.SavePlaceList,
          savePlaceListContext: {placeListId: savedPlaceListId},
        },
        {
          onSettled: () => {
            setShowSaveMissionCompleted(true);
          },
        },
      );
    },
  });

  useEffect(() => {
    return () => {
      setFilters({
        sortOption: null,
        scoreUnder: null,
        hasSlope: null,
        isRegistered: null,
      });
    };
  }, [setFilters]);

  const placeListQueryKey = useMemo(
    () => ['PlaceListDetail', placeListId, filters],
    [placeListId, filters],
  );

  const {data, isLoading, isError} = useQuery({
    queryKey: placeListQueryKey,
    queryFn: async () => {
      let sort: SearchPlaceSortDto | undefined;
      if (filters.sortOption === 'distance') {
        sort = SearchPlaceSortDto.Distance;
      } else if (filters.sortOption === 'accessibility_score') {
        sort = SearchPlaceSortDto.AccessibilityScore;
      }

      let currentLocation: {lat: number; lng: number} | undefined;
      try {
        const pos = await GeolocationUtils.getCurrentPosition();
        currentLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
      } catch {
        // 위치 권한 없으면 무시
      }

      const result = await api.getPlaceList({
        placeListId,
        currentLocation,
        sort,
        filters: {
          maxAccessibilityScore: filters.scoreUnder ?? undefined,
          hasSlope: filters.hasSlope ?? undefined,
          isRegistered: filters.isRegistered ?? undefined,
        },
      });
      return result.data;
    },
    placeholderData: previousData => previousData,
  });

  const items = useMemo(() => {
    return data?.places?.map(toPlaceMarkerItem) ?? [];
  }, [data?.places]);

  const hasFittedRef = useRef(false);
  useEffect(() => {
    if (items.length > 0 && !hasFittedRef.current) {
      hasFittedRef.current = true;
      setTimeout(() => {
        mapRef.current?.fitToItems(items, 60);
      }, 300);
    }
  }, [items]);

  const title = data?.placeList?.name ?? '장소 리스트';
  const description = data?.placeList?.description;
  const isSaved = data?.placeList?.isSaved ?? false;
  const placeCount = data?.placeList?.placeCount ?? 0;
  const nameChip = data?.placeList?.nameChip;
  const owner = data?.placeList?.owner;
  const themes = data?.placeList?.themes ?? [];
  const coverImageUrl = data?.placeList?.coverImageUrl;
  const challengeId = data?.placeList?.challengeId;
  const districtFilters = data?.placeList?.districtFilters ?? [];

  // 지도뷰 자치구 칩 필터 (Figma 288:6887). null = 전체. 리스트뷰에는 적용하지 않는다.
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [districtFilterHeight, setDistrictFilterHeight] = useState(0);
  const filterByDistrict = useCallback(
    (targets: PlaceMarkerItem[], district: string | null) =>
      district == null
        ? targets
        : targets.filter(item =>
            isAddressInDistrict(item.place.address, district),
          ),
    [],
  );
  const mapItems = useMemo(
    () => filterByDistrict(items, selectedDistrict),
    [filterByDistrict, items, selectedDistrict],
  );
  const handleSelectDistrict = useCallback(
    (district: string | null) => {
      setSelectedDistrict(district);
      const next = filterByDistrict(items, district);
      if (next.length > 0) {
        mapRef.current?.fitToItems(next, 60);
      }
    },
    [filterByDistrict, items],
  );

  const handleItemPress = useCallback(
    (item: PlaceMarkerItem) => {
      navigation.navigate(pdpScreen, {
        placeInfo: {placeId: item.place.id},
        specialAccessibility: item.specialAccessibility,
      });
    },
    [pdpScreen, navigation],
  );

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => (prev === 'map' ? 'list' : 'map'));
  }, []);

  const handleToggleSave = useCallback(() => {
    checkAuth(() => {
      toggleSave({isSaved, placeListId});
    });
  }, [checkAuth, toggleSave, isSaved, placeListId]);

  const handleShare = useCallback(async () => {
    try {
      const url = `https://link.staircrusher.club/7o6ck7?placeListId=${encodeURIComponent(placeListId)}`;
      await Share.share({
        message: `[${title}] 장소 리스트를 계단뿌셔클럽 앱에서 확인해보세요!\n${url}`,
      });
    } catch {
      // ignore
    }
  }, [title, placeListId]);

  const listData: ListSection[] = useMemo(
    () => [
      {type: 'header', key: 'header'},
      {type: 'filter', key: 'filter'},
      ...items.map(item => ({
        type: 'place' as const,
        key: item.place.id,
        data: item,
      })),
    ],
    [items],
  );

  // Wrapper for ItemMapView's ItemCard prop with hideActions
  const PlaceListItemCard = useCallback(
    (props: {item: PlaceMarkerItem; onPress?: () => void}) => (
      <SearchItemCard
        item={props.item}
        isHeightFlex
        hideActions
        hideScoreIcon
        hidePlaceTags
        onPress={props.onPress}
        listQueryKey={placeListQueryKey}
      />
    ),
    [placeListQueryKey],
  );

  // Card height from ItemMapList (242 + 28 = 270)
  const MAP_CARD_HEIGHT = 270;
  const floatingBottom =
    insets.bottom + (mapItems.length > 0 ? MAP_CARD_HEIGHT + 16 : 16);

  const renderListItem = useCallback(
    ({item}: ListRenderItemInfo<ListSection>) => {
      if (item.type === 'header') {
        const saveShareRow = (
          <SaveShareRow>
            <SaveButtonContainer
              elementName="place_list_detail_save_button"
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
            </SaveButtonContainer>
            <ShareButtonContainer
              elementName="place_list_detail_share_button"
              activeOpacity={0.8}
              onPress={handleShare}>
              <ShareIcon width={24} height={24} color="#24262B" />
            </ShareButtonContainer>
          </SaveShareRow>
        );
        // 통이미지 모드 (Figma 284:6339): 작성자·개수·설명·칩 대신 통이미지 + 함께 정복한 사람들.
        if (coverImageUrl) {
          return (
            <CoverHeaderSection>
              {/* contain: Android Glide 는 into(ImageView) 시점의 뷰 크기로 centerCrop 을 구워 넣는다.
                  원본 크기를 알기 전 래퍼가 임시 높이(실측 2214dp)로 깔린 채 로드되면 cover 는
                  좌우가 잘린 비트맵을 그대로 확대해 쓴다. 자동 높이라 최종 비율은 원본과 같으므로
                  contain 이어도 여백 없이 폭에 맞는다. */}
              <SccRemoteImage
                imageUrl={coverImageUrl}
                priority="high"
                resizeMode="contain"
              />
              {challengeId ? (
                <ConquerorsFoldingBox challengeId={challengeId} />
              ) : null}
              <CoverSaveShareContainer>{saveShareRow}</CoverSaveShareContainer>
            </CoverHeaderSection>
          );
        }
        const hasChips = nameChip != null || themes.length > 0;
        return (
          <HeaderSection>
            <InfoBlock>
              <TextBlock>
                <MetaRow>
                  <ProfileGroup>
                    <AvatarImage
                      source={
                        owner?.profileImageUrl
                          ? {uri: owner.profileImageUrl}
                          : sccProfileAvatarImage
                      }
                    />
                    <MetaText>{owner?.name}</MetaText>
                  </ProfileGroup>
                  <CountGroup>
                    <Dot />
                    <CountIconTextGroup>
                      <StoreAddressFillIcon
                        width={20}
                        height={20}
                        color={color.gray30v2}
                      />
                      <MetaText>{placeCount}개</MetaText>
                    </CountIconTextGroup>
                  </CountGroup>
                </MetaRow>
                {description ? (
                  <DescriptionText>{description}</DescriptionText>
                ) : null}
              </TextBlock>
              {hasChips ? (
                <ChipRow>
                  {nameChip ? <PlaceListNameChip {...nameChip} /> : null}
                  {themes.map(theme => (
                    <BadgeShell
                      key={theme}
                      backgroundColor={color.gray15v2}
                      textColor={color.gray80v2}
                      borderRadius={2}
                      paddingHorizontal={6}>
                      <BadgeText textColor={color.gray80v2}>
                        {THEME_LABEL_BY_VALUE[theme]}
                      </BadgeText>
                    </BadgeShell>
                  ))}
                </ChipRow>
              ) : null}
            </InfoBlock>
            {saveShareRow}
          </HeaderSection>
        );
      }
      if (item.type === 'filter') {
        return (
          <LogParamsProvider params={{viewMode: 'list'}}>
            <FilterBar
              mode="list"
              filters={filters}
              onOpenFilterModal={setFilterModalState}
            />
          </LogParamsProvider>
        );
      }
      return (
        <ListItemWrapper isFirst={items.indexOf(item.data) === 0}>
          <SearchItemCard
            item={item.data}
            isHeightFlex
            hideActions
            hideScoreIcon
            hidePlaceTags
            onPress={() => handleItemPress(item.data)}
            listQueryKey={placeListQueryKey}
          />
        </ListItemWrapper>
      );
    },
    [
      coverImageUrl,
      challengeId,
      owner,
      description,
      isSaved,
      placeCount,
      nameChip,
      themes,
      handleToggleSave,
      handleShare,
      handleItemPress,
      items,
      filters,
      setFilterModalState,
      placeListQueryKey,
    ],
  );

  return (
    <LogParamsProvider params={{place_list_id: placeListId}}>
      <Layout isHeaderVisible={false} safeAreaEdges={['top']}>
        <ListMapHeader
          viewMode={viewMode}
          title={title}
          onToggleViewMode={toggleViewMode}
          onClose={() => navigation.goBack()}
          toggleElementName={
            viewMode === 'list'
              ? 'place_list_detail_map_toggle'
              : 'place_list_detail_list_toggle'
          }
          closeElementName="place_list_detail_close"
        />

        {isLoading ? (
          <SearchLoading />
        ) : isError ? (
          <ErrorContainer>
            <ErrorText>리스트를 불러올 수 없습니다.</ErrorText>
          </ErrorContainer>
        ) : (
          <ContentContainer>
            {/* Fix 1: 지도 항상 렌더링 (뒤에 깔아두기) */}
            <MapAbsoluteContainer
              style={viewMode === 'list' ? {opacity: 0} : undefined}
              pointerEvents={viewMode === 'list' ? 'none' : 'auto'}>
              <ItemMapView
                ref={mapRef}
                items={mapItems}
                ItemCard={PlaceListItemCard}
                isRefreshVisible={false}
                onRefresh={() => {}}
                onCameraIdle={() => {}}
                myLocationBottomOffset={16}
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
                  elementName="place_list_detail_floating_map"
                  onPress={toggleViewMode}
                  style={{bottom: insets.bottom + 24}}
                />
              </ListOverlay>
            ) : (
              <>
                <LogParamsProvider params={{viewMode: 'map'}}>
                  <MapFilterOverlay>
                    {districtFilters.length > 0 ? (
                      <DistrictFilterChips
                        districts={districtFilters}
                        selected={selectedDistrict}
                        onSelect={handleSelectDistrict}
                        onLayout={e =>
                          setDistrictFilterHeight(e.nativeEvent.layout.height)
                        }
                      />
                    ) : null}
                    <FilterBar
                      mode="map"
                      filters={filters}
                      onOpenFilterModal={setFilterModalState}
                    />
                  </MapFilterOverlay>
                </LogParamsProvider>
                {/* 자치구 칩 영역만큼 내려 필터와 겹치지 않게 한다. */}
                <MapRightFloatingContainer
                  style={{
                    top:
                      MAP_RIGHT_FLOATING_TOP +
                      (districtFilters.length > 0 ? districtFilterHeight : 0),
                  }}>
                  <FloatingCircleButton
                    elementName="place_list_detail_map_save"
                    activeOpacity={0.8}
                    onPress={handleToggleSave}>
                    {isSaved ? (
                      <BookmarkOnIcon
                        width={16}
                        height={20}
                        viewBox="-2.5 -0.5 20 20"
                        color={color.brand40}
                      />
                    ) : (
                      <BookmarkIcon
                        width={16}
                        height={20}
                        viewBox="-2.5 -0.5 20 20"
                        color={color.gray90}
                      />
                    )}
                  </FloatingCircleButton>
                  <FloatingCircleButton
                    elementName="place_list_detail_map_share"
                    activeOpacity={0.8}
                    onPress={handleShare}>
                    <ShareIcon width={20} height={20} color={color.black} />
                  </FloatingCircleButton>
                </MapRightFloatingContainer>
                {/* Fix 2: 동적 bottom으로 카드 위에 배치 */}
                <FloatingViewModeButton
                  viewMode="map"
                  elementName="place_list_detail_floating_list"
                  onPress={toggleViewMode}
                  style={{bottom: floatingBottom}}
                />
              </>
            )}
          </ContentContainer>
        )}
        <PlaceListFilterModal
          filterAtom={placeListFilterAtom}
          modalStateAtom={placeListFilterModalStateAtom}
        />
        {showSaveMissionCompleted && (
          <MissionCompletedOverlay
            isVisible={true}
            itemImage={require('@/assets/img/tutorial/mission_complete_img_map.png')}
            description={`접근성 지도 획득!\n${
              userInfo?.nickname ?? '크러셔'
            }님이 찾은 지도로 접근성 좋은\n맛집, 카페를 확인할 수 있게 됐어요 👍`}
            confirmElementName="tutorial_mission_2_completed_confirm"
            onClose={() => {
              // 미션 완료 팝업 노출 자체가 fromTutorial=true 진입에서만 발생한다.
              // 닫기 시 TutorialMissionScreen 으로 popTo (native-stack v7 popTo 는
              // stack 에 있는 라우트까지 pop).
              setShowSaveMissionCompleted(false);
              navigation.popTo('TutorialMission', {
                scrollResetToken: Date.now(),
              });
            }}
          />
        )}
      </Layout>
    </LogParamsProvider>
  );
};

export default PlaceListDetailScreen;

// Styled Components

const Layout = styled(ScreenLayout)`
  background-color: ${color.white};
`;

const HeaderSection = styled.View`
  background-color: ${color.white};
  padding-horizontal: 20px;
  padding-top: 16px;
  padding-bottom: 20px;
  flex-direction: column;
  gap: 20px;
`;

const CoverHeaderSection = styled.View`
  background-color: ${color.white};
`;

const CoverSaveShareContainer = styled.View`
  padding: 16px 20px 20px 20px;
  background-color: ${color.white};
`;

const InfoBlock = styled.View`
  gap: 16px;
`;

const TextBlock = styled.View`
  gap: 12px;
`;

const MetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 7px;
`;

const ProfileGroup = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
`;

const AvatarImage = styled(Image)`
  width: 20px;
  height: 20px;
  border-radius: 10px;
`;

const CountGroup = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
`;

const Dot = styled.View`
  width: 2px;
  height: 2px;
  border-radius: 1px;
  background-color: ${color.gray30v2};
`;

const CountIconTextGroup = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 2px;
`;

const MetaText = styled.Text`
  font-size: 15px;
  font-family: ${font.pretendardRegular};
  line-height: 22px;
  letter-spacing: -0.3px;
  color: ${color.gray90v2};
`;

const DescriptionText = styled.Text`
  width: 100%;
  font-size: 16px;
  font-family: ${font.pretendardRegular};
  line-height: 24px;
  letter-spacing: -0.32px;
  color: ${color.gray70v2};
`;

const ChipRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const SaveShareRow = styled.View`
  flex-direction: row;
  gap: 8px;
`;

const SaveButtonContainer = styled(SccTouchableOpacity)<{$isSaved: boolean}>`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: 44px;
  border-radius: 8px;
  background-color: ${({$isSaved}) => ($isSaved ? '#D6EBFF' : '#0C76F7')};
  padding: 12px 28px 12px 24px;
  gap: 4px;
`;

const SaveButtonText = styled.Text<{$isSaved: boolean}>`
  font-family: ${font.pretendardMedium};
  font-size: 15px;
  line-height: 20px;
  letter-spacing: -0.3px;
  color: ${({$isSaved}) => ($isSaved ? color.black : color.white)};
  vertical-align: center;
`;

const ShareButtonContainer = styled(SccTouchableOpacity)`
  width: 44px;
  height: 44px;
  border-radius: 8px;
  border-width: 1px;
  border-color: #e3e4e8;
  background-color: ${color.white};
  align-items: center;
  justify-content: center;
`;

const ContentContainer = styled.View`
  flex: 1;
`;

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

const ListItemWrapper = styled.View<{isFirst: boolean}>`
  padding: 20px;
  border-top-width: ${({isFirst}) => (isFirst ? '0' : '1px')};
  border-top-color: #eff0f2;
`;

const MapFilterOverlay = styled.View`
  z-index: 10;
  elevation: 10;
`;

const MAP_RIGHT_FLOATING_TOP = 60;

const MapRightFloatingContainer = styled.View`
  position: absolute;
  right: 16px;
  gap: 8px;
  z-index: 20;
  elevation: 20;
`;

const FloatingCircleButton = styled(SccTouchableOpacity)`
  width: 38px;
  height: 38px;
  border-radius: 20px;
  background-color: ${color.white};
  align-items: center;
  justify-content: center;
  shadow-color: #000;
  shadow-offset: 0px 3px;
  shadow-opacity: 0.16;
  shadow-radius: 4.5px;
  elevation: 3;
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
