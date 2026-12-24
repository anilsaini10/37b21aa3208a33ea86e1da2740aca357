import React, {useEffect, useState} from 'react';
import {StyleSheet, View, type ViewStyle} from 'react-native';
import {BannerAd, BannerAdSize} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';
import {useAdContext} from './AdProvider';

let hasShownBanner = false;

interface AdBannerProps {
  unitId?: string;
  size?: BannerAdSize;
  style?: ViewStyle;
}

export function AdBanner({
  unitId,
  size = BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER,
  style,
}: AdBannerProps) {
  const {isAdReady} = useAdContext();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!hasShownBanner && isAdReady) {
      hasShownBanner = true;
      setVisible(true);
    }
  }, [isAdReady]);

  if (__DEV__ || !visible) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <BannerAd unitId={unitId ?? AdUnitIds.BANNER} size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
});
