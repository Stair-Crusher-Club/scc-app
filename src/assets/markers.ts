import {MarkerIcon, MarkerLevel} from '@/components/maps/MarkerItem';
import MarkerCafeOnRaw from '@/assets/icon/ic_marker_cafe_on.svg.txt';
import MarkerConvOnRaw from '@/assets/icon/ic_marker_conv_on.svg.txt';
import MarkerPharOnRaw from '@/assets/icon/ic_marker_phar_on.svg.txt';
import MarkerRestOnRaw from '@/assets/icon/ic_marker_rest_on.svg.txt';
import MarkerHosOnRaw from '@/assets/icon/ic_marker_hos_on.svg.txt';
import MarkerDefaultOnRaw from '@/assets/icon/ic_marker_default_on.svg.txt';
import MarkerToiletOnRaw from '@/assets/icon/ic_marker_toilet_on.svg.txt';
import MarkerToiletOffRaw from '@/assets/icon/ic_marker_toilet_off.svg.txt';
import MarkerCafeOffRaw from '@/assets/icon/ic_marker_cafe_off.svg.txt';
import MarkerConvOffRaw from '@/assets/icon/ic_marker_conv_off.svg.txt';
import MarkerPharOffRaw from '@/assets/icon/ic_marker_phar_off.svg.txt';
import MarkerRestOffRaw from '@/assets/icon/ic_marker_rest_off.svg.txt';
import MarkerHosOffRaw from '@/assets/icon/ic_marker_hos_off.svg.txt';
import MarkerDefaultOffRaw from '@/assets/icon/ic_marker_default_off.svg.txt';
import MarkerCafeReviewOnRaw from '@/assets/icon/ic_marker_cafe_review_on.svg.txt';
import MarkerConvReviewOnRaw from '@/assets/icon/ic_marker_conv_review_on.svg.txt';
import MarkerPharReviewOnRaw from '@/assets/icon/ic_marker_phar_review_on.svg.txt';
import MarkerRestReviewOnRaw from '@/assets/icon/ic_marker_rest_review_on.svg.txt';
import MarkerHosReviewOnRaw from '@/assets/icon/ic_marker_hos_review_on.svg.txt';
import MarkerDefaultReviewOnRaw from '@/assets/icon/ic_marker_default_review_on.svg.txt';
import MarkerCafeReviewOffRaw from '@/assets/icon/ic_marker_cafe_review_off.svg.txt';
import MarkerConvReviewOffRaw from '@/assets/icon/ic_marker_conv_review_off.svg.txt';
import MarkerPharReviewOffRaw from '@/assets/icon/ic_marker_phar_review_off.svg.txt';
import MarkerRestReviewOffRaw from '@/assets/icon/ic_marker_rest_review_off.svg.txt';
import MarkerHosReviewOffRaw from '@/assets/icon/ic_marker_hos_review_off.svg.txt';
import MarkerDefaultReviewOffRaw from '@/assets/icon/ic_marker_default_review_off.svg.txt';
import MarkerBbucleRoadBaseballOnRaw from '@/assets/icon/ic_marker_bbucle_baseball_on.svg.txt';
import MarkerBbucleRoadBaseballOffRaw from '@/assets/icon/ic_marker_bbucle_baseball_off.svg.txt';
import MarkerBbucleRoadConcertOnRaw from '@/assets/icon/ic_marker_bbucle_concert_on.svg.txt';
import MarkerBbucleRoadConcertOffRaw from '@/assets/icon/ic_marker_bbucle_concert_off.svg.txt';
import MarkerCinemaOnRaw from '@/assets/icon/ic_marker_cinema_on.svg.txt';
import MarkerCinemaOffRaw from '@/assets/icon/ic_marker_cinema_off.svg.txt';

export function getMarkerSvg(
  icon: MarkerIcon,
  isFocused: boolean,
  hasReview: boolean,
) {
  // 특수 핀(뿌클로드·영화관): 리뷰 변형·레벨 색 치환 없음 (Figma 482:917 off / 482:918 on)
  if (icon === 'cinema') {
    return isFocused ? MarkerCinemaOnRaw : MarkerCinemaOffRaw;
  }
  // BbucleRoad markers (no review variant)
  if (icon === 'bbucle_road_baseball') {
    return isFocused
      ? MarkerBbucleRoadBaseballOnRaw
      : MarkerBbucleRoadBaseballOffRaw;
  }
  if (icon === 'bbucle_road_concert') {
    return isFocused
      ? MarkerBbucleRoadConcertOnRaw
      : MarkerBbucleRoadConcertOffRaw;
  }

  if (isFocused) {
    if (hasReview) {
      switch (icon) {
        case 'cafe':
          return MarkerCafeReviewOnRaw;
        case 'conv':
          return MarkerConvReviewOnRaw;
        case 'phar':
          return MarkerPharReviewOnRaw;
        case 'rest':
          return MarkerRestReviewOnRaw;
        case 'hos':
          return MarkerHosReviewOnRaw;
        case 'default':
          return MarkerDefaultReviewOnRaw;
        case 'toilet':
          return MarkerToiletOnRaw;
      }
    } else {
      switch (icon) {
        case 'cafe':
          return MarkerCafeOnRaw;
        case 'conv':
          return MarkerConvOnRaw;
        case 'phar':
          return MarkerPharOnRaw;
        case 'rest':
          return MarkerRestOnRaw;
        case 'hos':
          return MarkerHosOnRaw;
        case 'default':
          return MarkerDefaultOnRaw;
        case 'toilet':
          return MarkerToiletOnRaw;
      }
    }
  } else {
    if (hasReview) {
      switch (icon) {
        case 'cafe':
          return MarkerCafeReviewOffRaw;
        case 'conv':
          return MarkerConvReviewOffRaw;
        case 'phar':
          return MarkerPharReviewOffRaw;
        case 'rest':
          return MarkerRestReviewOffRaw;
        case 'hos':
          return MarkerHosReviewOffRaw;
        case 'default':
          return MarkerDefaultReviewOffRaw;
        case 'toilet':
          return MarkerToiletOnRaw;
      }
    } else {
      switch (icon) {
        case 'cafe':
          return MarkerCafeOffRaw;
        case 'conv':
          return MarkerConvOffRaw;
        case 'phar':
          return MarkerPharOffRaw;
        case 'rest':
          return MarkerRestOffRaw;
        case 'hos':
          return MarkerHosOffRaw;
        case 'default':
          return MarkerDefaultOffRaw;
        case 'toilet':
          return MarkerToiletOffRaw;
      }
    }
  }
}

export const ToiletMarkerColor = '#0C76F7';

export const MarkerColors: Record<MarkerLevel, string> = {
  '0': '#06903A',
  '1': '#85CF3A',
  '2': '#FFC109',
  '3': '#FF9202',
  '4': '#FF5722',
  '5': '#E52123',
  none: '#9A9B9F',
  progress: '#FFC109',
};
