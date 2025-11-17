import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

interface PremiumBadgeProps {
  plan?: 'silver' | 'gold';
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export default function PremiumBadge({ plan = 'gold', size = 'medium', showText = true }: PremiumBadgeProps) {
  const badgeColor = plan === 'gold' ? '#FFD700' : '#C0C0C0';
  const badgeText = plan === 'gold' ? 'GOLD' : 'SILVER';
  const icon = plan === 'gold' ? '👑' : '⭐';

  const sizeStyles = {
    small: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      fontSize: 8,
      iconSize: 10,
    },
    medium: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      fontSize: 10,
      iconSize: 12,
    },
    large: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      fontSize: 12,
      iconSize: 14,
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: badgeColor,
          paddingHorizontal: currentSize.paddingHorizontal,
          paddingVertical: currentSize.paddingVertical,
        },
        Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
          },
          android: {
            elevation: 2,
          },
        }),
      ]}
    >
      <Text style={[styles.icon, { fontSize: currentSize.iconSize }]}>{icon}</Text>
      {showText && (
        <Text
          style={[
            styles.badgeText,
            {
              fontSize: currentSize.fontSize,
            },
          ]}
        >
          {badgeText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    gap: 4,
  },
  icon: {
    fontWeight: '700',
  },
  badgeText: {
    color: '#000000',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});

