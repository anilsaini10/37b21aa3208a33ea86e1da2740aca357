import {useCallback, useEffect} from 'react';
import {useInterstitialAd} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';

interface UseAdInterstitialOptions {
  unitId?: string;
  autoLoad?: boolean;
}

export function useAdInterstitial(options?: UseAdInterstitialOptions) {
  const {unitId, autoLoad = true} = options ?? {};

  const {isLoaded, isClosed, load, show, error} = useInterstitialAd(
    unitId ?? AdUnitIds.INTERSTITIAL,
    {requestNonPersonalizedAdsOnly: true},
  );

  useEffect(() => {
    if (autoLoad) {
      load();
    }
  }, [autoLoad, load]);

  useEffect(() => {
    if (isClosed && autoLoad) {
      load();
    }
  }, [isClosed, autoLoad, load]);

  const showAd = useCallback(() => {
    if (isLoaded) {
      show();
      return true;
    }
    return false;
  }, [isLoaded, show]);

  return {isLoaded, isClosed, load, showAd, error};
}
