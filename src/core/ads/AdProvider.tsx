import React, {createContext, useContext, useEffect, useState} from 'react';
import mobileAds, {MaxAdContentRating} from 'react-native-google-mobile-ads';

interface AdContextValue {
  isAdReady: boolean;
}

const AdContext = createContext<AdContextValue>({isAdReady: false});

export function useAdContext() {
  return useContext(AdContext);
}

export function AdProvider({children}: {children: React.ReactNode}) {
  const [isAdReady, setIsAdReady] = useState(false);

  useEffect(() => {
    mobileAds()
      .setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.G,
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
      })
      .then(() => mobileAds().initialize())
      .then(() => setIsAdReady(true));
  }, []);

  return (
    <AdContext.Provider value={{isAdReady}}>{children}</AdContext.Provider>
  );
}
