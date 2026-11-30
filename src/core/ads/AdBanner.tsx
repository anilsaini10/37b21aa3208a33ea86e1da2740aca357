import React from 'react';
import {StyleSheet, View, type ViewStyle} from 'react-native';
import {BannerAd, BannerAdSize} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';
import {useAdContext} from './AdProvider';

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

  if (!isAdReady) {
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
