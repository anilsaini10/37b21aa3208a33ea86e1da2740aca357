import {useEffect} from 'react';
import {useAppOpenAd} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';
import {useAdContext} from './AdProvider';

interface UseAdAppOpenOptions {
  unitId?: string;
  showOnLoad?: boolean;
}

export function useAdAppOpen(options?: UseAdAppOpenOptions) {
  const {unitId, showOnLoad = true} = options ?? {};
  const {isAdReady} = useAdContext();

  const {isLoaded, isClosed, load, show, error} = useAppOpenAd(
    unitId ?? AdUnitIds.APP_OPEN,
    {requestNonPersonalizedAdsOnly: true},
  );

  useEffect(() => {
    if (isAdReady) {
      load();
    }
  }, [isAdReady, load]);

  useEffect(() => {
    if (isLoaded && showOnLoad) {
      show();
    }
  }, [isLoaded, showOnLoad, show]);

  return {isLoaded, isClosed, load, show, error};
}
