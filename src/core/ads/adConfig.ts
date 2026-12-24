import {Platform} from 'react-native';
import {TestIds} from 'react-native-google-mobile-ads';

const PRODUCTION_AD_IDS = {
  BANNER: Platform.select({
    android: 'ca-app-pub-4457835794466726/7214738352',
    ios: 'ca-app-pub-4457835794466726/7214738352',
  })!,
  INTERSTITIAL: Platform.select({
    android: 'ca-app-pub-xxxxxxxxxxxxxxxx/bbbbbbbbbb',
    ios: 'ca-app-pub-xxxxxxxxxxxxxxxx/bbbbbbbbbb',
  })!,
  REWARDED: Platform.select({
    android: 'ca-app-pub-xxxxxxxxxxxxxxxx/cccccccccc',
    ios: 'ca-app-pub-xxxxxxxxxxxxxxxx/cccccccccc',
  })!,
  APP_OPEN: Platform.select({
    android: 'ca-app-pub-xxxxxxxxxxxxxxxx/dddddddddd',
    ios: 'ca-app-pub-xxxxxxxxxxxxxxxx/dddddddddd',
  })!,
  NATIVE: Platform.select({
    android: 'ca-app-pub-xxxxxxxxxxxxxxxx/eeeeeeeeee',
    ios: 'ca-app-pub-xxxxxxxxxxxxxxxx/eeeeeeeeee',
  })!,
};

export const AdUnitIds = __DEV__
  ? {
      BANNER: TestIds.ADAPTIVE_BANNER,
      INTERSTITIAL: TestIds.INTERSTITIAL,
      REWARDED: TestIds.REWARDED,
      APP_OPEN: TestIds.APP_OPEN,
      NATIVE: TestIds.NATIVE,
    }
  : PRODUCTION_AD_IDS;
