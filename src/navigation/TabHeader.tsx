import React from 'react';
import {Pressable, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme, useThemedStyles} from '../core/theme';
import {AppText, Icon, Row} from '../shared/components';
import type {HeaderAction} from '../shared/components/CustomHeader';

interface TabHeaderProps {
  title: string;
  icon: React.ReactNode;
  actions?: HeaderAction[];
}

export function TabHeader({title, icon, actions = []}: TabHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const {theme} = useTheme();
  const styles = useThemedStyles(t => ({
    container: {
      paddingTop: insets.top + t.spacing.xs,
      paddingBottom: t.spacing.xs,
      paddingHorizontal: t.spacing.lg,
      backgroundColor: t.colors.background,
    },
    actionButton: {padding: t.spacing.xs},
    actionButtonCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      padding: 0,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.primary,
    },
    actionBadge: {
      position: 'absolute',
      top: -2,
      right: -2,
      minWidth: 16,
      height: 16,
      paddingHorizontal: 3,
      borderRadius: 8,
      backgroundColor: t.colors.error,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBadgeText: {color: '#fff', fontSize: 9, fontWeight: '700'},
  }));

  return (
    <View style={styles.container}>
      <Row gap={10} align="center" justify="space-between">
        <Row gap={10} align="center" style={{flex: 1}}>
          {icon}
          <AppText variant="headerTitle">{title}</AppText>
        </Row>
        {actions.length > 0 ? (
          <Row gap={theme.spacing.sm} align="center">
            {actions.map((action, i) => (
              <Pressable key={i} onPress={action.onPress} hitSlop={10} style={[styles.actionButton, action.circle && styles.actionButtonCircle]}>
                <Icon name={action.icon} size={action.circle ? 18 : 22} color={action.circle ? theme.colors.onPrimary : theme.colors.text} />
                {action.badgeCount && action.badgeCount > 0 ? (
                  <View style={styles.actionBadge}>
                    <AppText style={styles.actionBadgeText}>
                      {action.badgeCount > 9 ? '9+' : action.badgeCount}
                    </AppText>
                  </View>
                ) : null}
              </Pressable>
            ))}
          </Row>
        ) : null}
      </Row>
    </View>
  );
}
