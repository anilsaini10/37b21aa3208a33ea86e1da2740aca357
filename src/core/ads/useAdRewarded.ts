import {useCallback, useEffect} from 'react';
import {useRewardedAd} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';

interface UseAdRewardedOptions {
  unitId?: string;
  autoLoad?: boolean;
}

export function useAdRewarded(options?: UseAdRewardedOptions) {
  const {unitId, autoLoad = true} = options ?? {};

  const {isLoaded, isClosed, isEarnedReward, load, show, reward, error} =
    useRewardedAd(unitId ?? AdUnitIds.REWARDED, {
      requestNonPersonalizedAdsOnly: true,
    });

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

  return {isLoaded, isClosed, isEarnedReward, load, showAd, reward, error};
}
