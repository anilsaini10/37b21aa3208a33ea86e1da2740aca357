import React, {useEffect, useState} from 'react';
import {Modal, Pressable, View, useWindowDimensions} from 'react-native';
import {BannerAd, BannerAdSize} from 'react-native-google-mobile-ads';
import {AdUnitIds} from './adConfig';
import {useAdContext} from './AdProvider';
import {useThemedStyles} from '../theme';
import {Icon} from '../../shared/components/Icon';

let hasShownBanner = false;

interface AdBannerProps {
  unitId?: string;
  size?: BannerAdSize;
}

export function AdBanner({
  unitId,
  size = BannerAdSize.MEDIUM_RECTANGLE,
}: AdBannerProps) {
  const {isAdReady} = useAdContext();
  const [visible, setVisible] = useState(false);
  const {width: screenWidth} = useWindowDimensions();
  const styles = useThemedStyles(t => ({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    card: {
      borderRadius: t.radius.lg,
      overflow: 'hidden',
      backgroundColor: t.colors.surface,
    },
    closeButton: {
      position: 'absolute',
      top: -36,
      right: 0,
      zIndex: 10,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(0,0,0,0.5)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    adContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: t.spacing.xs,
    },
  }));

  useEffect(() => {
    if (!hasShownBanner && isAdReady) {
      hasShownBanner = true;
      setVisible(true);
    }
  }, [isAdReady]);

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => setVisible(false)}>
      <View style={styles.overlay}>
        <View style={[styles.card, {maxWidth: screenWidth - 48}]}>
          <Pressable
            onPress={() => setVisible(false)}
            hitSlop={12}
            style={styles.closeButton}>
            <Icon name="close" size={20} color="#fff" />
          </Pressable>
          <View style={styles.adContainer}>
            <BannerAd unitId={unitId ?? AdUnitIds.BANNER} size={size} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
